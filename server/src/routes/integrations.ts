import { Router, Response } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../db/index";
import { integrations } from "../db/schema";
import { requireAuth } from "../middleware/auth";
import { requireOrg, requireRole, OrgRequest } from "../middleware/org";

const router = Router();
router.use(requireAuth);
router.use(requireOrg);

// ─── GET /api/integrations — list org's integrations ───────────────

router.get("/", async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const results = await db
      .select()
      .from(integrations)
      .where(eq(integrations.orgId, req.orgId!))
      .orderBy(desc(integrations.createdAt));

    res.json(results);
  } catch (error) {
    console.error("Error fetching integrations:", error);
    res.status(500).json({ error: "Failed to fetch integrations" });
  }
});

// ─── POST /api/integrations — create integration (admin+) ─────────

router.post("/", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { name, type, config } = req.body;

    if (!name || !type) {
      res.status(400).json({ error: "name and type are required" });
      return;
    }

    if (!["email_inbound", "webhook_outbound"].includes(type)) {
      res.status(400).json({ error: "type must be email_inbound or webhook_outbound" });
      return;
    }

    if (type === "webhook_outbound" && !config?.url) {
      res.status(400).json({ error: "webhook_outbound requires config.url" });
      return;
    }

    const [created] = await db
      .insert(integrations)
      .values({
        orgId: req.orgId!,
        name,
        type,
        config: config || {},
      })
      .returning();

    res.status(201).json(created);
  } catch (error) {
    console.error("Error creating integration:", error);
    res.status(500).json({ error: "Failed to create integration" });
  }
});

// ─── PUT /api/integrations/:id — update integration (admin+) ──────

router.put("/:id", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [existing] = await db
      .select()
      .from(integrations)
      .where(
        and(eq(integrations.id, id), eq(integrations.orgId, req.orgId!))
      );

    if (!existing) {
      res.status(404).json({ error: "Integration not found" });
      return;
    }

    const { name, config, isActive } = req.body;

    const [updated] = await db
      .update(integrations)
      .set({
        ...(name !== undefined && { name }),
        ...(config !== undefined && { config }),
        ...(isActive !== undefined && { isActive }),
        updatedAt: new Date(),
      })
      .where(eq(integrations.id, id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error("Error updating integration:", error);
    res.status(500).json({ error: "Failed to update integration" });
  }
});

// ─── DELETE /api/integrations/:id — delete integration (admin+) ────

router.delete("/:id", requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const [existing] = await db
      .select()
      .from(integrations)
      .where(
        and(eq(integrations.id, id), eq(integrations.orgId, req.orgId!))
      );

    if (!existing) {
      res.status(404).json({ error: "Integration not found" });
      return;
    }

    await db.delete(integrations).where(eq(integrations.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting integration:", error);
    res.status(500).json({ error: "Failed to delete integration" });
  }
});

export default router;
