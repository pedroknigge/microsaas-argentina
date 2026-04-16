import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSubscription as getMpSubscription } from "@/lib/mercadopago/subscriptions";
import { logger } from "@/lib/logger";

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  logger.info("Subscription sync job started");

  // Get all active subscriptions with MP preapproval IDs
  const activeSubs = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.status, "active"));

  let synced = 0;
  for (const sub of activeSubs) {
    if (!sub.mpPreapprovalId) continue;
    try {
      const mpSub = await getMpSubscription(sub.mpPreapprovalId);
      if (mpSub && mpSub.status !== "authorized") {
        const newStatus =
          mpSub.status === "paused"
            ? "paused"
            : mpSub.status === "cancelled"
              ? "cancelled"
              : sub.status;
        if (newStatus !== sub.status) {
          await db
            .update(subscriptions)
            .set({
              status: newStatus as "active" | "paused" | "cancelled" | "pending" | "expired",
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.id, sub.id));
          logger.info("Subscription status synced", {
            subId: sub.id,
            oldStatus: sub.status,
            newStatus,
          });
          synced++;
        }
      }
    } catch (err) {
      logger.error("Failed to sync subscription", { subId: sub.id, error: String(err) });
    }
  }

  logger.info("Subscription sync job completed", { total: activeSubs.length, synced });
  return NextResponse.json({ synced, total: activeSubs.length });
}
