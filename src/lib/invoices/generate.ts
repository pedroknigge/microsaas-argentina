import { renderToBuffer } from "@react-pdf/renderer";
import { InvoicePDF, type InvoiceData } from "./template";
import { createAdminClient } from "@/lib/supabase/admin";
import { db } from "@/db";
import { payments, profiles, plans as plansTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

const INVOICE_BUCKET = process.env.SUPABASE_INVOICE_BUCKET || "invoices";

export async function generateInvoiceForPayment(paymentId: string): Promise<{
  invoiceNumber: string;
  url: string;
}> {
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
  if (!payment) throw new Error("Payment not found");
  if (payment.invoiceUrl && payment.invoiceNumber) {
    return { invoiceNumber: payment.invoiceNumber, url: payment.invoiceUrl };
  }

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, payment.userId))
    .limit(1);

  let planName = "Suscripción";
  if (payment.mpRawData) {
    const raw = payment.mpRawData as { metadata?: { plan_id?: string } };
    if (raw?.metadata?.plan_id) {
      const [plan] = await db
        .select({ name: plansTable.name })
        .from(plansTable)
        .where(eq(plansTable.id, raw.metadata.plan_id))
        .limit(1);
      if (plan) planName = plan.name;
    }
  }

  const adminClient = createAdminClient();
  const { data: authUser } = await adminClient.auth.admin.getUserById(payment.userId);
  const email = authUser?.user?.email;

  const invoiceNumber = `FAC-${new Date(payment.createdAt).getFullYear()}-${payment.id.slice(0, 8).toUpperCase()}`;

  const data: InvoiceData = {
    invoiceNumber,
    date: new Date(payment.createdAt).toLocaleDateString("es-AR"),
    issuer: {
      name: process.env.INVOICE_ISSUER_NAME || "MiSaaS SRL",
      cuit: process.env.INVOICE_ISSUER_CUIT,
      condicionIva: process.env.INVOICE_ISSUER_CONDICION_IVA || "Responsable Inscripto",
      direccion: process.env.INVOICE_ISSUER_DIRECCION,
    },
    customer: {
      fullName: profile?.fullName,
      email,
      cuit: profile?.cuit,
      razonSocial: profile?.razonSocial,
      condicionIva: profile?.condicionIva,
      direccionFiscal: profile?.direccionFiscal,
    },
    planName,
    netAmount: payment.netAmount ?? 0,
    ivaAmount: payment.ivaAmount ?? 0,
    totalAmount: payment.amount,
    currency: payment.currency,
    mpPaymentId: payment.mpPaymentId || undefined,
  };

  const buffer = await renderToBuffer(InvoicePDF({ data }));
  const path = `${payment.userId}/${invoiceNumber}.pdf`;

  const { error: uploadError } = await adminClient.storage
    .from(INVOICE_BUCKET)
    .upload(path, buffer, {
      contentType: "application/pdf",
      upsert: true,
    });
  if (uploadError) {
    logger.error("Invoice upload failed", { paymentId, error: uploadError.message });
    throw uploadError;
  }

  const { data: signed } = await adminClient.storage
    .from(INVOICE_BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 30); // 30 days

  const url = signed?.signedUrl || "";

  await db
    .update(payments)
    .set({ invoiceUrl: url, invoiceNumber })
    .where(eq(payments.id, paymentId));

  logger.info("Invoice generated", { paymentId, invoiceNumber });
  return { invoiceNumber, url };
}
