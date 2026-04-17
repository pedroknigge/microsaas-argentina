/**
 * AFIP integration stub.
 *
 * Replace with real WSFE (Factura Electrónica) client using afip.ts or
 * a similar library when ready to issue official fiscal invoices.
 * Requires AFIP digital certificate + WSFE credentials.
 */

import { logger } from "@/lib/logger";

export interface AfipInvoiceRequest {
  cuit: string;
  concepto: 1 | 2 | 3; // 1=Productos, 2=Servicios, 3=Ambos
  tipoDocumento: number;
  numeroDocumento: string;
  tipoComprobante: number; // 1=A, 6=B, 11=C
  netAmount: number;
  ivaAmount: number;
  total: number;
}

export interface AfipInvoiceResponse {
  cae: string;
  caeVencimiento: string;
  numero: number;
}

export async function requestCAE(req: AfipInvoiceRequest): Promise<AfipInvoiceResponse | null> {
  if (!process.env.AFIP_ENABLED) {
    logger.debug("AFIP disabled (AFIP_ENABLED not set) — skipping CAE request", {
      cuit: req.cuit,
    });
    return null;
  }
  throw new Error("AFIP integration not implemented. Configure certificate and WSFE client.");
}
