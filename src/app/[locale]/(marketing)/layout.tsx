import { MarketingNavbar } from "@/components/marketing/marketing-navbar";
import { Footer } from "@/components/layout/footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingNavbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
