import { db } from "../db/index";
import { integrations } from "../db/schema";
import { eq, and } from "drizzle-orm";

interface WebhookPayload {
  event: string;
  data: Record<string, any>;
  timestamp: string;
}

export async function dispatchWebhooks(
  orgId: string,
  event: string,
  data: Record<string, any>
): Promise<void> {
  const outboundIntegrations = await db
    .select()
    .from(integrations)
    .where(
      and(
        eq(integrations.orgId, orgId),
        eq(integrations.type, "webhook_outbound"),
        eq(integrations.isActive, true)
      )
    );

  const payload: WebhookPayload = {
    event,
    data,
    timestamp: new Date().toISOString(),
  };

  const promises = outboundIntegrations.map((integration) => {
    const config = integration.config as { url?: string };
    if (!config.url) return Promise.resolve();
    return fireWebhook(config.url, payload);
  });

  await Promise.allSettled(promises);
}

async function fireWebhook(url: string, payload: WebhookPayload): Promise<void> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      console.error(
        `Webhook to ${url} failed with status ${response.status}`
      );
      // Retry once
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
  } catch (error) {
    console.error(`Webhook to ${url} failed:`, error);
  }
}
