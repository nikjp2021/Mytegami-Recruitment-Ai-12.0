import { Router, Response } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../db/index";
import { analyses } from "../db/schema";
import { runFullAnalysis } from "../services/gemini";
import { requireAuth } from "../middleware/auth";
import { requireOrg, OrgRequest } from "../middleware/org";

const router = Router();
router.use(requireAuth);
router.use(requireOrg);

// ─── GET /api/analyses — list org's analyses ───────────────────────

router.get("/", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const results = await db
      .select()
      .from(analyses)
      .where(eq(analyses.orgId, req.orgId!))
      .orderBy(desc(analyses.createdAt));

    res.json(results);
  } catch (error) {
    console.error("Error fetching analyses:", error);
    res.status(500).json({ error: "Failed to fetch analyses" });
  }
});

// ─── GET /api/analyses/:id — get single analysis ──────────────────

router.get("/:id", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [result] = await db
      .select()
      .from(analyses)
      .where(
        and(eq(analyses.id, id), eq(analyses.orgId, req.orgId!))
      );

    if (!result) {
      res.status(404).json({ error: "Analysis not found" });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error("Error fetching analysis:", error);
    res.status(500).json({ error: "Failed to fetch analysis" });
  }
});

// ─── POST /api/analyses — run a new analysis ──────────────────────

router.post("/", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { jobDescription, resumeText, coverLetterText, candidateName, jobPostId } = req.body;

    if (!jobDescription) {
      res.status(400).json({ error: "jobDescription is required" });
      return;
    }

    const candidateDocuments = [resumeText, coverLetterText]
      .filter(Boolean)
      .join("\n\n---\n\n");

    const { steps, groundingChunks } = await runFullAnalysis(
      jobDescription,
      candidateDocuments
    );

    const overallScore =
      steps.find((s) => s.step.step === 4)?.step.data?.scores?.role_alignment_score ?? null;

    const [saved] = await db
      .insert(analyses)
      .values({
        orgId: req.orgId!,
        userId: req.userId!,
        jobPostId: jobPostId || null,
        candidateName: candidateName || null,
        jobDescription,
        resumeText: resumeText || null,
        coverLetterText: coverLetterText || null,
        steps,
        groundingChunks,
        finalRecommendation: steps[steps.length - 1]?.step.data ?? null,
        overallScore,
        status: "completed",
        source: "manual",
      })
      .returning();

    res.status(201).json(saved);
  } catch (error) {
    console.error("Error running analysis:", error);
    const message =
      error instanceof Error ? error.message : "Analysis failed";
    res.status(500).json({ error: message });
  }
});

// ─── DELETE /api/analyses/:id — delete an analysis ─────────────────

router.delete("/:id", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [existing] = await db
      .select()
      .from(analyses)
      .where(
        and(eq(analyses.id, id), eq(analyses.orgId, req.orgId!))
      );

    if (!existing) {
      res.status(404).json({ error: "Analysis not found" });
      return;
    }

    await db.delete(analyses).where(eq(analyses.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting analysis:", error);
    res.status(500).json({ error: "Failed to delete analysis" });
  }
});

export default router;
