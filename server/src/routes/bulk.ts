import { Router, Response } from "express";
import multer from "multer";
import { eq, and, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../db/index";
import { bulkImports, inboundMessages, analyses, jobPosts } from "../db/schema";
import { requireAuth } from "../middleware/auth";
import { requireOrg, requireRole, OrgRequest } from "../middleware/org";
import { parseFile, isResumeOrCoverLetter } from "../services/fileParser";
import { runFullAnalysis } from "../services/gemini";
import { dispatchWebhooks } from "../services/webhookDispatcher";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });
const router = Router();
router.use(requireAuth);
router.use(requireOrg);

// ─── POST /api/bulk/upload — upload multiple resumes ───────────────

router.post(
  "/upload",
  requireRole("owner", "admin", "member"),
  upload.array("files", 50),
  async (req: OrgRequest, res: Response): Promise<void> => {
    try {
      const { jobPostId } = req.body;
      const files = (req.files as Express.Multer.File[]) || [];

      if (files.length === 0) {
        res.status(400).json({ error: "No files uploaded" });
        return;
      }

      let jobDescription = "";

      if (jobPostId) {
        const [post] = await db
          .select()
          .from(jobPosts)
          .where(and(eq(jobPosts.id, jobPostId), eq(jobPosts.orgId, req.orgId!)));

        if (!post) {
          res.status(404).json({ error: "Job post not found" });
          return;
        }
        jobDescription = post.description;
      }

      // Create bulk import record
      const [bulkImport] = await db
        .insert(bulkImports)
        .values({
          id: randomUUID(),
          orgId: req.orgId!,
          jobPostId: jobPostId || null,
          fileName: `${files.length} files`,
          totalCandidates: files.length,
          status: "processing",
        })
        .returning();

      // Respond immediately
      res.status(202).json({
        importId: bulkImport.id,
        totalCandidates: files.length,
        status: "processing",
      });

      // Process files async
      processBulkFiles(
        req.orgId!,
        bulkImport.id,
        files,
        jobPostId || null,
        jobDescription,
        req.userId!
      ).catch((err) => console.error("Bulk processing failed:", err));
    } catch (error) {
      console.error("Bulk upload error:", error);
      res.status(500).json({ error: "Failed to process bulk upload" });
    }
  }
);

// ─── GET /api/bulk/imports — list bulk imports ─────────────────────

router.get("/imports", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const results = await db
      .select()
      .from(bulkImports)
      .where(eq(bulkImports.orgId, req.orgId!))
      .orderBy(desc(bulkImports.createdAt));

    res.json(results);
  } catch (error) {
    console.error("Error fetching bulk imports:", error);
    res.status(500).json({ error: "Failed to fetch bulk imports" });
  }
});

// ─── GET /api/bulk/imports/:id — get import status ─────────────────

router.get("/imports/:id", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [result] = await db
      .select()
      .from(bulkImports)
      .where(
        and(eq(bulkImports.id, id), eq(bulkImports.orgId, req.orgId!))
      );

    if (!result) {
      res.status(404).json({ error: "Import not found" });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error("Error fetching import:", error);
    res.status(500).json({ error: "Failed to fetch import" });
  }
});

async function processBulkFiles(
  orgId: string,
  importId: string,
  files: Express.Multer.File[],
  jobPostId: string | null,
  jobDescription: string,
  userId: string
): Promise<void> {
  let processed = 0;
  let failed = 0;

  for (const file of files) {
    try {
      const parsed = await parseFile(file.buffer, file.originalname, file.mimetype);
      const role = isResumeOrCoverLetter(file.originalname, file.originalname);

      const resumeText = role === "cover_letter" ? null : parsed;
      const coverLetterText = role === "cover_letter" ? parsed : null;

      const candidateName = file.originalname.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");

      // Create inbound message
      const [message] = await db
        .insert(inboundMessages)
        .values({
          orgId,
          jobPostId: jobPostId || undefined,
          userId,
          source: "bulk",
          senderName: candidateName,
          subject: `Bulk import: ${file.originalname}`,
          resumeText,
          coverLetterText,
          attachmentCount: 1,
          status: "processing",
        })
        .returning();

      // Run analysis
      if (resumeText && jobDescription) {
        try {
          const { steps, groundingChunks } = await runFullAnalysis(
            jobDescription,
            [resumeText, coverLetterText].filter(Boolean).join("\n\n---\n\n")
          );

          const overallScore =
            steps.find((s) => s.step.step === 4)?.step.data?.scores?.role_alignment_score ?? null;

          const [savedAnalysis] = await db
            .insert(analyses)
            .values({
              orgId,
              userId,
              jobPostId,
              candidateName,
              jobDescription,
              resumeText,
              coverLetterText,
              steps,
              groundingChunks,
              finalRecommendation: steps[steps.length - 1]?.step.data ?? null,
              overallScore,
              status: "completed",
              source: "bulk",
            })
            .returning();

          await db
            .update(inboundMessages)
            .set({ status: "completed", analysisId: savedAnalysis.id })
            .where(eq(inboundMessages.id, message.id));

          processed++;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Analysis failed";
          await db
            .update(inboundMessages)
            .set({ status: "failed", errorMessage: msg })
            .where(eq(inboundMessages.id, message.id));
          failed++;
        }
      } else {
        await db
          .update(inboundMessages)
          .set({ status: "failed", errorMessage: "No resume text or job description" })
          .where(eq(inboundMessages.id, message.id));
        failed++;
      }

      // Update bulk import progress
      await db
        .update(bulkImports)
        .set({ processedCount: processed, failedCount: failed, updatedAt: new Date() })
        .where(eq(bulkImports.id, importId));
    } catch (err) {
      failed++;
      console.error(`Failed to process file ${file.originalname}:`, err);
    }
  }

  // Mark import as completed
  await db
    .update(bulkImports)
    .set({
      processedCount: processed,
      failedCount: failed,
      status: failed === files.length ? "failed" : "completed",
      updatedAt: new Date(),
    })
    .where(eq(bulkImports.id, importId));

  // Fire webhook
  await dispatchWebhooks(orgId, "bulk.completed", {
    importId,
    total: files.length,
    processed,
    failed,
  });
}

export default router;
