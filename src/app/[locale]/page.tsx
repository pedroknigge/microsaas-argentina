import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CreditCard, Shield, Globe } from "lucide-react";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { Testimonials } from "@/components/marketing/testimonials";
import { MarketingNavbar } from "@/components/marketing/marketing-navbar";

export default function LandingPage() {
  const t = useTranslations("landing");

  const faqItems = [
    { question: t("faq.q1"), answer: t("faq.a1") },
    { question: t("faq.q2"), answer: t("faq.a2") },
    { question: t("faq.q3"), answer: t("faq.a3") },
    { question: t("faq.q4"), answer: t("faq.a4") },
  ];

  const testimonials = [
    {
      quote: t("testimonials.t1.quote"),
      name: t("testimonials.t1.name"),
      role: t("testimonials.t1.role"),
    },
    {
      quote: t("testimonials.t2.quote"),
      name: t("testimonials.t2.name"),
      role: t("testimonials.t2.role"),
    },
    {
      quote: t("testimonials.t3.quote"),
      name: t("testimonials.t3.name"),
      role: t("testimonials.t3.role"),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-24 text-center md:py-32">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            {t("hero.title")}
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">{t("hero.subtitle")}</p>
          <div className="flex gap-4">
            <Link
              href={{ pathname: "/registro", query: { plan: "free" } } as never}
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-11 items-center justify-center rounded-md px-8 text-sm font-medium"
            >
              {t("hero.cta")}
            </Link>
            <Link
              href="/precios"
              className="hover:bg-accent inline-flex h-11 items-center justify-center rounded-md border px-8 text-sm font-medium"
            >
              {t("hero.secondaryCta")}
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="bg-muted/50 border-t py-24">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">{t("features.title")}</h2>
            <div className="grid gap-8 md:grid-cols-3">
              <FeatureCard
                icon={<CreditCard className="h-8 w-8" />}
                title={t("features.payments.title")}
                description={t("features.payments.description")}
              />
              <FeatureCard
                icon={<Shield className="h-8 w-8" />}
                title={t("features.auth.title")}
                description={t("features.auth.description")}
              />
              <FeatureCard
                icon={<Globe className="h-8 w-8" />}
                title={t("features.i18n.title")}
                description={t("features.i18n.description")}
              />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">{t("testimonials.title")}</h2>
            <Testimonials items={testimonials} />
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-muted/50 border-t py-24">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">{t("faq.title")}</h2>
            <FaqAccordion items={faqItems} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="text-muted-foreground mx-auto max-w-5xl px-4 text-center text-sm">
          &copy; {new Date().getFullYear()} MiSaaS. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-background flex flex-col items-center gap-4 rounded-lg border p-6 text-center">
      <div className="text-primary">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}
