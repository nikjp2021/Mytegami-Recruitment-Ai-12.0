import { Router, Request, Response } from "express";
import multer from "multer";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../db/index";
import { jobPosts, inboundMessages, analyses, organizations } from "../db/schema";
import { parseFile, isResumeOrCoverLetter } from "../services/fileParser";
import { runFullAnalysis } from "../services/gemini";
import { dispatchWebhooks } from "../services/webhookDispatcher";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const router = Router();

// ─── GET /api/webhooks/inbound/:channelId — verify channel exists ────

router.get("/inbound/:channelId", async (req: Request, res: Response): Promise<void> => {
  const channelId = req.params.channelId as string;
  const [post] = await db
    .select()
    .from(jobPosts)
    .where(eq(jobPosts.channelId, channelId));

  if (!post) {
    res.status(404).json({ error: "Channel not found" });
    return;
  }

  res.json({ status: "ok", jobTitle: post.title });
});

// ─── POST /api/webhooks/inbound/:channelId — receive inbound files ───

router.post(
  "/inbound/:channelId",
  upload.array("files", 5),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const channelId = req.params.channelId as string;
      // 1. Look up job post by channelId
      const [post] = await db
        .select()
        .from(jobPosts)
        .where(eq(jobPosts.channelId, channelId));

      if (!post) {
        res.status(404).json({ error: "Channel not found" });
        return;
      }

      if (!post.isActive) {
        res.status(410).json({ error: "This job post is no longer active" });
        return;
      }

      // 2. Extract sender info from body
      const senderEmail =
        (req.body.from as string) ||
        (req.body.sender as string) ||
        (req.body.email as string) ||
        null;
      const senderName =
        (req.body.name as string) ||
        (req.body.sender_name as string) ||
        null;
      const subject =
        (req.body.subject as string) ||
        (req.body["body-subject"] as string) ||
        "Application";
      const bodyText =
        (req.body["body-text"] as string) ||
        (req.body["body-plain"] as string) ||
        (req.body.text as string) ||
        (req.body.body as string) ||
        "";

      // 3. Parse attached files
      const files = (req.files as Express.Multer.File[]) || [];
      let resumeText: string | null = null;
      let coverLetterText: string | null = null;

      for (const file of files) {
        const parsed = await parseFile(file.buffer, file.originalname, file.mimetype);
        const role = isResumeOrCoverLetter(file.originalname, subject);

        if (role === "resume" || (!resumeText && role === "unknown" && !coverLetterText)) {
          if (!resumeText) {
            resumeText = parsed;
          } else if (!coverLetterText) {
            coverLetterText = parsed;
          }
        } else if (role === "cover_letter") {
          coverLetterText = parsed;
        }
      }

      // If no attachments but body has text, use body as resume
      if (!resumeText && bodyText && bodyText.trim().length > 50) {
        resumeText = bodyText;
      }

      // 4. Create inbound message record
      const [message] = await db
        .insert(inboundMessages)
        .values({
          orgId: post.orgId,
          jobPostId: post.id,
          source: "email",
          senderEmail,
          senderName,
          subject,
          rawBody: bodyText.substring(0, 5000),
          resumeText,
          coverLetterText,
          attachmentCount: files.length,
          status: "processing",
        })
        .returning();

      // Respond immediately — analysis runs async
      res.status(202).json({
        status: "accepted",
        messageId: message.id,
        attachmentsProcessed: files.length,
      });

      // 5. Run analysis asynchronously
      runAnalysisAsync(post, message.id, senderName, resumeText, coverLetterText).catch(
        (err) => console.error("Async analysis failed:", err)
      );
    } catch (error) {
      console.error("Inbound webhook error:", error);
      res.status(500).json({ error: "Failed to process inbound message" });
    }
  }
);

// ─── GET /api/webhooks/messages — list all org messages (pipeline view) ──

router.get(
  "/messages",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const orgId = req.query.orgId as string;
      if (!orgId) {
        res.status(400).json({ error: "orgId query param is required" });
        return;
      }

      const messages = await db
        .select({
          message: inboundMessages,
          jobTitle: jobPosts.title,
        })
        .from(inboundMessages)
        .innerJoin(jobPosts, eq(inboundMessages.jobPostId, jobPosts.id))
        .where(eq(inboundMessages.orgId, orgId))
        .orderBy(desc(inboundMessages.createdAt));

      res.json(messages);
    } catch (error) {
      console.error("Error fetching pipeline messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  }
);

async function runAnalysisAsync(
  post: { id: string; orgId: string; description: string },
  messageId: string,
  candidateName: string | null,
  resumeText: string | null,
  coverLetterText: string | null
): Promise<void> {
  try {
    if (!resumeText) {
      await db
        .update(inboundMessages)
        .set({ status: "failed", errorMessage: "No resume text could be extracted" })
        .where(eq(inboundMessages.id, messageId));
      return;
    }

    const { steps, groundingChunks } = await runFullAnalysis(
      post.description,
      [resumeText, coverLetterText].filter(Boolean).join("\n\n---\n\n")
    );

    const overallScore =
      steps.find((s) => s.step.step === 4)?.step.data?.scores?.role_alignment_score ?? null;

    const [savedAnalysis] = await db
      .insert(analyses)
      .values({
        orgId: post.orgId,
        jobPostId: post.id,
        candidateName,
        jobDescription: post.description,
        resumeText,
        coverLetterText: coverLetterText || null,
        steps,
        groundingChunks,
        finalRecommendation: steps[steps.length - 1]?.step.data ?? null,
        overallScore,
        status: "completed",
        source: "webhook",
      })
      .returning();

    await db
      .update(inboundMessages)
      .set({ status: "completed", analysisId: savedAnalysis.id })
      .where(eq(inboundMessages.id, messageId));

    // Fire outbound webhooks
    await dispatchWebhooks(post.orgId, "analysis.completed", {
      messageId,
      analysisId: savedAnalysis.id,
      jobPostId: post.id,
      overallScore,
      recommendationCategory:
        steps[steps.length - 1]?.step.data?.Recommendation_Category ?? null,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    await db
      .update(inboundMessages)
      .set({ status: "failed", errorMessage: msg })
      .where(eq(inboundMessages.id, messageId));

    await dispatchWebhooks(post.orgId, "analysis.failed", {
      messageId,
      error: msg,
    });
  }
}

export default router;
