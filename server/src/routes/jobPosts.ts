import { Router, Response } from "express";
import { eq, and, desc } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../db/index";
import { jobPosts, inboundMessages } from "../db/schema";
import { requireAuth } from "../middleware/auth";
import { requireOrg, requireRole, OrgRequest } from "../middleware/org";

const router = Router();
router.use(requireAuth);
router.use(requireOrg);

// ─── GET /api/job-posts — list org's job posts ─────────────────────

router.get("/", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const results = await db
      .select()
      .from(jobPosts)
      .where(eq(jobPosts.orgId, req.orgId!))
      .orderBy(desc(jobPosts.createdAt));

    res.json(results);
  } catch (error) {
    console.error("Error fetching job posts:", error);
    res.status(500).json({ error: "Failed to fetch job posts" });
  }
});

// ─── GET /api/job-posts/:id — get single job post ──────────────────

router.get("/:id", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [post] = await db
      .select()
      .from(jobPosts)
      .where(
        and(eq(jobPosts.id, id), eq(jobPosts.orgId, req.orgId!))
      );

    if (!post) {
      res.status(404).json({ error: "Job post not found" });
      return;
    }

    res.json(post);
  } catch (error) {
    console.error("Error fetching job post:", error);
    res.status(500).json({ error: "Failed to fetch job post" });
  }
});

// ─── POST /api/job-posts — create job post (admin+) ────────────────

router.post("/", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { title, description, integrationId, inboundEmail } = req.body;

    if (!title || !description) {
      res.status(400).json({ error: "title and description are required" });
      return;
    }

    const channelId = randomUUID();

    const [created] = await db
      .insert(jobPosts)
      .values({
        orgId: req.orgId!,
        title,
        description,
        channelId,
        integrationId: integrationId || null,
        inboundEmail: inboundEmail || null,
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error("Error creating job post:", error);
    res.status(500).json({ error: "Failed to create job post" });
  }
});

// ─── PUT /api/job-posts/:id — update job post (admin+) ─────────────

router.put("/:id", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [existing] = await db
      .select()
      .from(jobPosts)
      .where(
        and(eq(jobPosts.id, id), eq(jobPosts.orgId, req.orgId!))
      );

    if (!existing) {
      res.status(404).json({ error: "Job post not found" });
      return;
    }

    const { title, description, integrationId, isActive } = req.body;

    const [updated] = await db
      .update(jobPosts)
      .set({
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(integrationId !== undefined && { integrationId }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: new Date(),
      })
      .where(eq(jobPosts.id, id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error("Error updating job post:", error);
    res.status(500).json({ error: "Failed to update job post" });
  }
});

// ─── DELETE /api/job-posts/:id — delete job post (admin+) ──────────

router.delete("/:id", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [existing] = await db
      .select()
      .from(jobPosts)
      .where(
        and(eq(jobPosts.id, id), eq(jobPosts.orgId, req.orgId!))
      );

    if (!existing) {
      res.status(404).json({ error: "Job post not found" });
      return;
    }

    await db.delete(jobPosts).where(eq(jobPosts.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting job post:", error);
    res.status(500).json({ error: "Failed to delete job post" });
  }
});

// ─── GET /api/job-posts/:id/messages — list inbound messages ───────

router.get("/:id/messages", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [post] = await db
      .select()
      .from(jobPosts)
      .where(
        and(eq(jobPosts.id, id), eq(jobPosts.orgId, req.orgId!))
      );

    if (!post) {
      res.status(404).json({ error: "Job post not found" });
      return;
    }

    const messages = await db
      .select()
      .from(inboundMessages)
      .where(eq(inboundMessages.jobPostId, id))
      .orderBy(desc(inboundMessages.createdAt));

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

export default router;
