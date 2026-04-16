import { MercadoPagoConfig } from "mercadopago";

export const mpConfig = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
});
