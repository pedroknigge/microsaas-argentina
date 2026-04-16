import { getTranslations } from "next-intl/server";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { PricingCards } from "./pricing-cards";

export default async function PreciosPage({
  searchParams,
}: {
  searchParams: Promise<{ autoselect?: string; yearly?: string }>;
}) {
  const t = await getTranslations("pricing");
  const { autoselect, yearly } = await searchParams;

  const activePlans = await db
    .select()
    .from(plans)
    .where(eq(plans.isActive, true))
    .orderBy(plans.sortOrder);

  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-4 text-lg">{t("subtitle")}</p>
      </div>
      <PricingCards plans={activePlans} autoselect={autoselect} autoselectYearly={yearly === "1"} />
    </section>
  );
}
