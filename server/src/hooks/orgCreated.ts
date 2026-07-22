import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { organizations, orgMembers } from "../db/schema";
import { randomUUID } from "crypto";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 50);
}

export async function createOrgForNewUser(userId: string, email: string, name: string) {
  const baseSlug = slugify(name.split(" ")[0] || email.split("@")[0] || "workspace");
  let slug = baseSlug;
  let suffix = 0;

  // Ensure unique slug
  while (true) {
    const [existing] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.slug, slug));
    if (!existing) break;
    suffix++;
    slug = `${baseSlug}-${suffix}`;
  }

  const orgName = name.includes(" ") ? `${name.split(" ")[0]}'s Workspace` : `${name}'s Workspace`;

  const [org] = await db
    .insert(organizations)
    .values({ id: randomUUID(), name: orgName, slug })
    .returning();

  await db.insert(orgMembers).values({
    id: randomUUID(),
    orgId: org.id,
    userId,
    role: "owner",
  });

  return org;
}
