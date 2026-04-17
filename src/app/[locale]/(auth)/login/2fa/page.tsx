import { MfaChallengeForm } from "@/components/auth/mfa-challenge-form";

export default async function MfaChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect } = await searchParams;
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Verificación en dos pasos</h1>
        <p className="text-muted-foreground text-sm">
          Ingresá el código de tu app de autenticación.
        </p>
      </div>
      <MfaChallengeForm redirectTo={redirect || "/inicio"} />
    </div>
  );
}
