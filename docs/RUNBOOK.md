# MicroSaaS — Operations Runbook

Para problemas comunes en producción. Siempre empezar con logs en `/admin/observabilidad`.

## Webhook de MercadoPago caído

**Síntoma:** pagos aprobados en MP pero sin registrarse en DB.

1. Verificar logs: `/admin/observabilidad` → filtrar por `correlationId`.
2. Revisar tabla `webhook_events`:
   ```sql
   select * from webhook_events where status = 'failed' order by created_at desc limit 20;
   ```
3. Reintentar desde admin: acción `replayWebhook(eventId)`.
4. Si MP dejó de reenviar, consultar pago manualmente:
   ```
   curl -H "Authorization: Bearer $MP_TOKEN" https://api.mercadopago.com/v1/payments/{id}
   ```
5. Verificar `MERCADOPAGO_WEBHOOK_SECRET` coincida con configuración en panel MP.

**Rollback:** ninguno necesario — el webhook es idempotente via `provider_event_id`.

## MercadoPago API lenta o con timeouts

**Síntoma:** checkouts fallando, `getPaymentDetails` timeout.

1. Status page: https://status.mercadopago.com
2. Si persiste >5 min, comunicar en homepage banner.
3. Los webhooks fallidos quedan en `webhook_events` con `status='failed'` — se reintentan desde admin cuando MP se recupera.
4. Alertar: revisar logs de errores 5xx en últimas 2h.

## Reset de una suscripción

**Caso:** cliente duplicado, cambio manual de plan, corrección post-refund.

1. Admin → `/admin/suscripciones` → encontrar el usuario.
2. Usar `overrideSubscriptionStatus(subscriptionId, newStatus)`.
3. Si hay que cancelar en MP también, usar `cancelSubscription(mpPreapprovalId)` antes del override.
4. Registrar motivo en notas internas (TODO: tabla `audit_log`).

## Reembolsar un pago

1. Admin → `/admin/pagos` → encontrar el pago.
2. `refundPaymentAction(paymentId)` — llama a `/v1/payments/{id}/refunds` de MP.
3. El registro en DB queda con `status='refunded'`.
4. El cliente recibirá crédito según método de pago original (tarjeta: 5–10 días hábiles).

## Email no se envía

1. Revisar Resend dashboard: https://resend.com/emails
2. Verificar `RESEND_API_KEY` y `RESEND_FROM_EMAIL` (dominio verificado).
3. Los emails críticos (recibo, cancelación) se loggean con nivel `info`. Si no hay log, nunca se intentó enviar — revisar la saga del webhook.
4. Reenvío manual: correr el paso `SEND_RECEIPT` de la saga vía script.

## Usuario bloqueado / reclamo de acceso

1. `/admin/usuarios` → buscar por email/nombre.
2. Si suspendido por error: `unsuspendUser(userId)`.
3. Si problema de MFA: pedir factor ID, unenroll vía `unenrollMFA` (requiere sesión del usuario — alternativa: Supabase admin panel).
4. Como último recurso: impersonar con `impersonateUser(userId)` — genera magic link.

## Base de datos — migración fallida

1. **Nunca** corregir manualmente en prod sin backup.
2. `npm run db:generate` local → revisar SQL → aplicar a staging primero.
3. Rollback: cada migration debe tener un `-- rollback:` comentado con el SQL inverso.
4. Si una migration ya parcial quedó aplicada: evaluar si seguir adelante (forward fix) o revertir manualmente.

## Performance: alto uso de DB

1. Revisar queries lentas en Supabase dashboard → SQL → Query performance.
2. Agregar índice si hay sequential scan sobre tabla grande.
3. Common: añadir índice en `payments.user_id`, `subscriptions.user_id` si falta.

## Escalación

- **P1 (pagos/login caídos):** resolver dentro 1h. Aviso en homepage.
- **P2 (features rotas no bloqueantes):** resolver en el día.
- **P3 (cosmetic/edge):** semana siguiente.
