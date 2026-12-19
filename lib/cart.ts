import "server-only"
import type { Cart } from "@/types"
import { fetchCart } from "@/lib/api/cart"
import { readCartToken } from "@/lib/cart-token"
import { zeroMoney } from "@/lib/money"

export function emptyCart(): Cart {
  return { lines: [], itemsCount: 0, total: zeroMoney() }
}

/** Cart for server rendering. Never throws: an unknown token or an unreachable backend renders as an empty cart. */
export async function getCurrentCart(): Promise<Cart> {
  const token = await readCartToken()
  if (!token) return emptyCart()
  try {
    return (await fetchCart(token)).cart
  } catch (error) {
    console.error("Failed to load cart:", error)
    return emptyCart()
  }
}
