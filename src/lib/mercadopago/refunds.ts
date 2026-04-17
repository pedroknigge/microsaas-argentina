import { mpConfig } from "./client";

interface RefundResponse {
  id: number;
  payment_id: number;
  amount: number;
  status: string;
  date_created?: string;
}

export async function refundPayment(mpPaymentId: string, amount?: number): Promise<RefundResponse> {
  const res = await fetch(`https://api.mercadopago.com/v1/payments/${mpPaymentId}/refunds`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${mpConfig.accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": `refund-${mpPaymentId}-${Date.now()}`,
    },
    body: amount ? JSON.stringify({ amount: amount / 100 }) : undefined,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`MP refund failed (${res.status}): ${body}`);
  }

  return res.json() as Promise<RefundResponse>;
}
