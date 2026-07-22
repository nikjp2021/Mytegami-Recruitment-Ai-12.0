import { Router, Request, Response } from "express";
import { eq, and, isNull } from "drizzle-orm";
import { randomUUID, randomBytes } from "crypto";
import { db } from "../db/index";
import { orgInvites, orgMembers, organizations, user } from "../db/schema";
import { requireAuth, AuthenticatedRequest } from "../middleware/auth";
import { requireOrg, requireRole, OrgRequest } from "../middleware/org";

const router = Router();

// ─── POST /api/orgs/:orgId/invites — create invite (auth + org required) ──

router.post(
  "/orgs/:orgId/invites",
  requireAuth,
  requireOrg,
  requireRole("owner", "admin"),
  async (req: OrgRequest, res: Response): Promise<void> => {
    try {
      const { email, role } = req.body;

      if (!email) {
        res.status(400).json({ error: "Email is required" });
        return;
      }

      const inviteRole = ["admin", "member"].includes(role) ? role : "member";

      // Check if already a member
      const [existingMember] = await db
        .select({ id: orgMembers.id })
        .from(orgMembers)
        .innerJoin(user, eq(orgMembers.userId, user.id))
        .where(
          and(
            eq(orgMembers.orgId, req.orgId!),
            eq(user.email, email)
          )
        );

      if (existingMember) {
        res.status(409).json({ error: "User is already a member of this organization" });
        return;
      }

      // Check for pending invite
      const [pendingInvite] = await db
        .select({ id: orgInvites.id })
        .from(orgInvites)
        .where(
          and(
            eq(orgInvites.orgId, req.orgId!),
            eq(orgInvites.email, email),
            isNull(orgInvites.acceptedAt)
          )
        );

      if (pendingInvite) {
        res.status(409).json({ error: "An invite has already been sent to this email" });
        return;
      }

      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const [invite] = await db
        .insert(orgInvites)
        .values({
          id: randomUUID(),
          orgId: req.orgId!,
          email,
          token,
          role: inviteRole,
          invitedBy: req.userId!,
          expiresAt,
        })
        .returning();

      res.status(201).json({
        id: invite.id,
        email: invite.email,
        role: invite.role,
        token: invite.token,
        expiresAt: invite.expiresAt,
      });
    } catch (error) {
      console.error("Error creating invite:", error);
      res.status(500).json({ error: "Failed to create invite" });
    }
  }
);

// ─── GET /api/orgs/:orgId/invites — list pending invites ──────────

router.get(
  "/orgs/:orgId/invites",
  requireAuth,
  requireOrg,
  requireRole("owner", "admin"),
  async (req: OrgRequest, res: Response): Promise<void> => {
    try {
      const invites = await db
        .select()
        .from(orgInvites)
        .where(
          and(
            eq(orgInvites.orgId, req.orgId!),
            isNull(orgInvites.acceptedAt)
          )
        );

      res.json(invites);
    } catch (error) {
      console.error("Error fetching invites:", error);
      res.status(500).json({ error: "Failed to fetch invites" });
    }
  }
);

// ─── DELETE /api/orgs/:orgId/invites/:id — revoke invite ──────────

router.delete(
  "/orgs/:orgId/invites/:id",
  requireAuth,
  requireOrg,
  requireRole("owner", "admin"),
  async (req: OrgRequest, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;
      await db
        .delete(orgInvites)
        .where(
          and(
            eq(orgInvites.id, id),
            eq(orgInvites.orgId, req.orgId!)
          )
        );

      res.json({ success: true });
    } catch (error) {
      console.error("Error revoking invite:", error);
      res.status(500).json({ error: "Failed to revoke invite" });
    }
  }
);

// ─── GET /api/invites/:token — view invite details (public) ────────

router.get("/:token", async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.params.token as string;
    const [invite] = await db
      .select({
        id: orgInvites.id,
        email: orgInvites.email,
        role: orgInvites.role,
        expiresAt: orgInvites.expiresAt,
        acceptedAt: orgInvites.acceptedAt,
        orgName: organizations.name,
        orgSlug: organizations.slug,
      })
      .from(orgInvites)
      .innerJoin(organizations, eq(orgInvites.orgId, organizations.id))
      .where(eq(orgInvites.token, token));

    if (!invite) {
      res.status(404).json({ error: "Invite not found" });
      return;
    }

    if (invite.acceptedAt) {
      res.status(410).json({ error: "Invite already accepted" });
      return;
    }

    if (new Date() > new Date(invite.expiresAt)) {
      res.status(410).json({ error: "Invite has expired" });
      return;
    }

    res.json(invite);
  } catch (error) {
    console.error("Error viewing invite:", error);
    res.status(500).json({ error: "Failed to view invite" });
  }
});

// ─── POST /api/invites/:token/accept — accept invite (auth required) ──

router.post(
  "/:token/accept",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const token = req.params.token as string;
      const [invite] = await db
        .select()
        .from(orgInvites)
        .where(eq(orgInvites.token, token));

      if (!invite) {
        res.status(404).json({ error: "Invite not found" });
        return;
      }

      if (invite.acceptedAt) {
        res.status(410).json({ error: "Invite already accepted" });
        return;
      }

      if (new Date() > new Date(invite.expiresAt)) {
        res.status(410).json({ error: "Invite has expired" });
        return;
      }

      // Check if already a member
      const [existingMember] = await db
        .select({ id: orgMembers.id })
        .from(orgMembers)
        .where(
          and(
            eq(orgMembers.orgId, invite.orgId),
            eq(orgMembers.userId, req.userId!)
          )
        );

      if (existingMember) {
        res.status(409).json({ error: "You are already a member of this organization" });
        return;
      }

      // Add membership
      await db.insert(orgMembers).values({
        id: randomUUID(),
        orgId: invite.orgId,
        userId: req.userId!,
        role: invite.role,
      });

      // Mark invite as accepted
      await db
        .update(orgInvites)
        .set({ acceptedAt: new Date() })
        .where(eq(orgInvites.id, invite.id));

      // Return the org
      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, invite.orgId));

      res.json({ ...org, role: invite.role });
    } catch (error) {
      console.error("Error accepting invite:", error);
      res.status(500).json({ error: "Failed to accept invite" });
    }
  }
);

export default router;
