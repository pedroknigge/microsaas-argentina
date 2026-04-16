import { Link } from "@/i18n/navigation";

export function Footer() {
  return (
    <footer className="border-t py-8">
      <div className="text-muted-foreground mx-auto flex max-w-5xl items-center justify-between px-4 text-sm">
        <Link href="/" className="hover:text-foreground font-medium">
          MiSaaS
        </Link>
        <p>&copy; {new Date().getFullYear()} MiSaaS</p>
      </div>
    </footer>
  );
}
