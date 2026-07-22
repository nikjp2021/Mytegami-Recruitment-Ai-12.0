import { Router, Response } from "express";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../db/index";
import { organizations, orgMembers, user } from "../db/schema";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { requireOrg, requireRole, OrgRequest } from "../middleware/org";

const router = Router();
router.use(requireAuth);

// ─── GET /api/orgs — list user's organizations ─────────────────────

router.get("/", async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const memberships = await db
      .select({
        org: organizations,
        role: orgMembers.role,
      })
      .from(orgMembers)
      .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
      .where(eq(orgMembers.userId, req.userId!));

    res.json(
      memberships.map((m) => ({
        ...m.org,
        role: m.role,
      }))
    );
  } catch (error) {
    console.error("Error fetching orgs:", error);
    res.status(500).json({ error: "Failed to fetch organizations" });
  }
});

// ─── POST /api/orgs — create organization ──────────────────────────

router.post("/", async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: "Organization name is required (min 2 chars)" });
      return;
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .substring(0, 50);

    // Check slug uniqueness
    const [existing] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.slug, slug));

    if (existing) {
      res.status(409).json({ error: "An organization with this name already exists" });
      return;
    }

    const [org] = await db
      .insert(organizations)
      .values({ id: randomUUID(), name: name.trim(), slug })
      .returning();

    await db.insert(orgMembers).values({
      id: randomUUID(),
      orgId: org.id,
      userId: req.userId!,
      role: "owner",
    });

    res.status(201).json({ ...org, role: "owner" });
  } catch (error) {
    console.error("Error creating org:", error);
    res.status(500).json({ error: "Failed to create organization" });
  }
});

// ─── GET /api/orgs/:id — get org details ──────────────────────────

router.get("/:id", requireOrg, async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, req.orgId!));

    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }

    res.json({ ...org, role: req.orgRole });
  } catch (error) {
    console.error("Error fetching org:", error);
    res.status(500).json({ error: "Failed to fetch organization" });
  }
});

// ─── PUT /api/orgs/:id — update org (owner/admin only) ────────────

router.put("/:id", requireOrg, requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { name } = req.body;

    const [updated] = await db
      .update(organizations)
      .set({
        ...(name && { name }),
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, req.orgId!))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error("Error updating org:", error);
    res.status(500).json({ error: "Failed to update organization" });
  }
});

// ─── GET /api/orgs/:id/members — list members ─────────────────────

router.get("/:id/members", requireOrg, async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const members = await db
      .select({
        membershipId: orgMembers.id,
        role: orgMembers.role,
        createdAt: orgMembers.createdAt,
        userId: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      })
      .from(orgMembers)
      .innerJoin(user, eq(orgMembers.userId, user.id))
      .where(eq(orgMembers.orgId, req.orgId!));

    res.json(members);
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ error: "Failed to fetch members" });
  }
});

// ─── PUT /api/orgs/:id/members/:userId — update role (owner only) ──

router.put("/:id/members/:userId", requireOrg, requireRole("owner"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    const { role } = req.body;
    if (!["admin", "member"].includes(role)) {
      res.status(400).json({ error: "Role must be admin or member" });
      return;
    }

    // Cannot change own role
    if (req.params.userId === req.userId) {
      res.status(400).json({ error: "Cannot change your own role" });
      return;
    }

    const userId = req.params.userId as string;
    const [updated] = await db
      .update(orgMembers)
      .set({ role })
      .where(
        and(
          eq(orgMembers.orgId, req.orgId!),
          eq(orgMembers.userId, userId)
        )
      )
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating member:", error);
    res.status(500).json({ error: "Failed to update member" });
  }
});

// ─── DELETE /api/orgs/:id/members/:userId — remove member ──────────

router.delete("/:id/members/:userId", requireOrg, requireRole("owner", "admin"), async (req: OrgRequest, res: Response): Promise<void> => {
  try {
    // Cannot remove yourself if you're the owner
    if (req.params.userId === req.userId && req.orgRole === "owner") {
      res.status(400).json({ error: "Owner cannot remove themselves. Transfer ownership first." });
      return;
    }

    const userId = req.params.userId as string;
    await db
      .delete(orgMembers)
      .where(
        and(
          eq(orgMembers.orgId, req.orgId!),
          eq(orgMembers.userId, userId)
        )
      );

    res.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    res.status(500).json({ error: "Failed to remove member" });
  }
});

export default router;
