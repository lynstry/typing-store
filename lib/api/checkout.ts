import "server-only"
import type { Order } from "@/types"
import type { CheckoutRequestDto, OrderDto, ResourceDto } from "@/lib/api/dto"
import { apiFetch } from "@/lib/api/http"
import { toOrder } from "@/lib/api/mappers"

/**
 * The order is built from the server-side cart identified by the token, never from client-sent
 * items or prices. The idempotency key makes retries and double submits return the same order.
 */
export async function createOrder(cartToken: string, request: CheckoutRequestDto, idempotencyKey: string): Promise<Order> {
  const { data } = await apiFetch<ResourceDto<OrderDto>>("/checkout", {
    method: "POST",
    body: request,
    cartToken,
    idempotencyKey,
    cache: "no-store",
  })
  return toOrder(data)
}
