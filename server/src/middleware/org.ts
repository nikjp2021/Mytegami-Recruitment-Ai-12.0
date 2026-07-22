import { Response, NextFunction } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "../db/index";
import { orgMembers } from "../db/schema";
import { AuthenticatedRequest } from "./auth";

export interface OrgRequest extends AuthenticatedRequest {
  orgId?: string;
  orgRole?: string;
}

export async function requireOrg(
  req: OrgRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const orgId = (req.headers["x-org-id"] as string) || (req.query.orgId as string);

  if (!orgId) {
    res.status(400).json({ error: "X-Org-Id header is required" });
    return;
  }

  try {
    const [membership] = await db
      .select()
      .from(orgMembers)
      .where(
        and(
          eq(orgMembers.orgId, orgId),
          eq(orgMembers.userId, req.userId!)
        )
      );

    if (!membership) {
      res.status(403).json({ error: "You are not a member of this organization" });
      return;
    }

    req.orgId = orgId;
    req.orgRole = membership.role;
    next();
  } catch {
    res.status(500).json({ error: "Failed to verify organization membership" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: OrgRequest, res: Response, next: NextFunction): void => {
    if (!req.orgRole || !roles.includes(req.orgRole)) {
      res.status(403).json({ error: `Requires role: ${roles.join(" or ")}` });
      return;
    }
    next();
  };
}
