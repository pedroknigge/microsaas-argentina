import { MagicLinkForm } from "@/components/auth/magic-link-form";

export default function MagicLinkPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Entrar con magic link</h1>
        <p className="text-muted-foreground text-sm">
          Te enviamos un link por email para iniciar sesión sin contraseña.
        </p>
      </div>
      <MagicLinkForm />
    </div>
  );
}
