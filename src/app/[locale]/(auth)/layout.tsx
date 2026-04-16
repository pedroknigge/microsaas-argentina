import { Link } from "@/i18n/navigation";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <Link href="/" className="mb-8 text-2xl font-bold">
        MiSaaS
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
