import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Contraseña requerida"),
  redirectTo: z.string().optional(),
});

export const registerSchema = z.object({
  fullName: z.string().min(1, "Nombre requerido"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  plan: z.string().optional(),
  yearly: z.string().optional(),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const updatePasswordSchema = z.object({
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const magicLinkSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(1, "Nombre requerido"),
  phone: z.string().optional(),
});

export const updatePreferencesSchema = z.object({
  locale: z.enum(["es", "en"]),
  timezone: z.string().min(1),
});

export const updateTaxInfoSchema = z.object({
  cuit: z.string().optional(),
  razonSocial: z.string().optional(),
  condicionIva: z
    .enum(["responsable_inscripto", "monotributista", "consumidor_final", "exento"])
    .optional(),
  direccionFiscal: z.string().optional(),
});

export const selectPlanSchema = z.object({
  planId: z.string().min(1, "Plan requerido"),
  yearly: z.boolean(),
});

export const phoneLoginSchema = z.object({
  phone: z.string().min(10, "Teléfono inválido"),
});

export const verifyOtpSchema = z.object({
  phone: z.string().min(10),
  token: z.string().min(6, "Código inválido"),
});

export function parseFormData<T extends z.ZodType>(
  schema: T,
  formData: FormData
): { success: true; data: z.infer<T> } | { success: false; error: string } {
  const raw: Record<string, unknown> = {};
  formData.forEach((value, key) => {
    raw[key] = value;
  });
  const result = schema.safeParse(raw);
  if (!result.success) {
    const firstError = result.error.issues[0];
    return { success: false, error: firstError?.message || "Datos inválidos" };
  }
  return { success: true, data: result.data };
}
