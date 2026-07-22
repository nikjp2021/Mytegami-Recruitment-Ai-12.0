import { Router } from "express";
import { auth } from "../auth/index";
import { createOrgForNewUser } from "../hooks/orgCreated";
import { db } from "../db/index";
import { user, orgMembers, organizations } from "../db/schema";
import { eq } from "drizzle-orm";

const router = Router();

// Catch-all handler for Better Auth API routes
router.all("/*", async (req, res) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        headers.set(key, Array.isArray(value) ? value.join(", ") : String(value));
      }
    }

    const protocol = req.protocol;
    const host = req.headers.host || "localhost";
    const url = new URL(req.originalUrl, `${protocol}://${host}`);

    const webReq = new globalThis.Request(url.toString(), {
      method: req.method,
      headers,
      body: req.method !== "GET" && req.method !== "HEAD"
        ? JSON.stringify(req.body)
        : undefined,
    });

    const response = await auth.handler(webReq);

    // Auto-create organization on successful sign-up
    const isSignUp = req.originalUrl.includes("/sign-up/") && response.status >= 200 && response.status < 300;
    let responseBody: string | null = null;

    if (isSignUp) {
      responseBody = await response.text();
      try {
        const body = JSON.parse(responseBody);
        if (body?.user?.id) {
          const newUser = body.user;
          // Check if user already has an org (idempotency)
          const [existingMembership] = await db
            .select({ id: orgMembers.id })
            .from(orgMembers)
            .where(eq(orgMembers.userId, newUser.id));

          if (!existingMembership) {
            const org = await createOrgForNewUser(newUser.id, newUser.email, newUser.name || newUser.email.split("@")[0]);
            body.org = { id: org.id, name: org.name, slug: org.slug, role: "owner" };
            responseBody = JSON.stringify(body);
          }
        }
      } catch (hookErr) {
        console.error("Post-signup org creation failed:", hookErr);
      }
    }

    res.status(response.status);

    response.headers.forEach((value: string, key: string) => {
      res.setHeader(key, value);
    });

    if (responseBody !== null) {
      res.send(responseBody);
    } else {
      const body = await response.text();
      res.send(body);
    }
  } catch (error) {
    console.error("Auth handler error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
