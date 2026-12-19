"use server"

import type { ActionResult, Cart } from "@/types"
import { addCartItem, removeCartItem, updateCartItem, deleteCart, type CartWithToken } from "@/lib/api/cart"
import { isApiError } from "@/lib/api/errors"
import { emptyCart } from "@/lib/cart"
import { clearCartToken, readCartToken, writeCartToken } from "@/lib/cart-token"

const MAX_QUANTITY = 99

const isId = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0
const isQuantity = (value: unknown, min: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= MAX_QUANTITY

function errorMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.isUnavailable) return "The store is temporarily unavailable. Please try again later."
    if (error.status === 422) return Object.values(error.fieldErrors)[0]?.[0] ?? error.message
    return error.message
  }
  return "Something went wrong. Please try again."
}

async function runCartAction(operation: (token: string | null) => Promise<CartWithToken>): Promise<ActionResult<Cart>> {
  const token = await readCartToken()
  try {
    const result = await operation(token)
    if (result.token !== token) await writeCartToken(result.token)
    return { ok: true, data: result.cart }
  } catch (error) {
    // The backend no longer knows this cart (expired or deleted): drop the stale token.
    if (isApiError(error) && error.status === 404 && token) {
      await clearCartToken()
      return { ok: false, error: "Your cart has expired. Please add the items again." }
    }
    console.error("Cart action failed:", error)
    return { ok: false, error: errorMessage(error) }
  }
}

export async function addToCart(productId: number, quantity = 1): Promise<ActionResult<Cart>> {
  if (!isId(productId) || !isQuantity(quantity, 1)) return { ok: false, error: "Invalid product or quantity" }
  return runCartAction((token) => addCartItem(token, productId, quantity))
}

export async function updateCartLine(lineId: number, quantity: number): Promise<ActionResult<Cart>> {
  if (!isId(lineId) || !isQuantity(quantity, 0)) return { ok: false, error: "Invalid quantity" }
  return runCartAction((token) => {
    if (!token) throw new Error("No cart")
    return quantity === 0 ? removeCartItem(token, lineId) : updateCartItem(token, lineId, quantity)
  })
}

export async function removeCartLine(lineId: number): Promise<ActionResult<Cart>> {
  if (!isId(lineId)) return { ok: false, error: "Invalid cart item" }
  return runCartAction((token) => {
    if (!token) throw new Error("No cart")
    return removeCartItem(token, lineId)
  })
}

export async function clearCart(): Promise<ActionResult<Cart>> {
  const token = await readCartToken()
  if (token) {
    try {
      await deleteCart(token)
    } catch (error) {
      if (!isApiError(error) || error.status !== 404) {
        console.error("Clearing cart failed:", error)
        return { ok: false, error: errorMessage(error) }
      }
    }
    await clearCartToken()
  }
  return { ok: true, data: emptyCart() }
}
