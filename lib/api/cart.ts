import "server-only"
import type { Cart } from "@/types"
import type { CartDto, ResourceDto } from "@/lib/api/dto"
import { apiFetch } from "@/lib/api/http"
import { toCart } from "@/lib/api/mappers"

export interface CartWithToken {
  cart: Cart
  token: string
}

async function cartRequest(
  path: string,
  cartToken: string | null,
  options: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown } = {}
): Promise<CartWithToken> {
  const { data } = await apiFetch<ResourceDto<CartDto>>(path, { ...options, cartToken, cache: "no-store" })
  return { cart: toCart(data), token: data.token }
}

export function fetchCart(cartToken: string) {
  return cartRequest("/cart", cartToken)
}

/** Without a token (or with an unknown one) the backend creates a new cart and returns its token. */
export function addCartItem(cartToken: string | null, productId: number, quantity: number) {
  return cartRequest("/cart/items", cartToken, { method: "POST", body: { product_id: productId, quantity } })
}

export function updateCartItem(cartToken: string, lineId: number, quantity: number) {
  return cartRequest(`/cart/items/${lineId}`, cartToken, { method: "PATCH", body: { quantity } })
}

export function removeCartItem(cartToken: string, lineId: number) {
  return cartRequest(`/cart/items/${lineId}`, cartToken, { method: "DELETE" })
}

export async function deleteCart(cartToken: string): Promise<void> {
  await apiFetch<void>("/cart", { method: "DELETE", cartToken, cache: "no-store" })
}
