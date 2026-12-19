"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import type { ActionResult, Cart } from "@/types"
import { addToCart, clearCart, removeCartLine, updateCartLine } from "@/lib/actions/cart"

interface CartContextValue {
  cart: Cart
  isPending: boolean
  error: string | null
  addItem: (productId: number) => Promise<boolean>
  updateQuantity: (lineId: number, quantity: number) => Promise<boolean>
  removeLine: (lineId: number) => Promise<boolean>
  clear: () => Promise<boolean>
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

export function CartProvider({ initialCart, children }: { initialCart: Cart; children: ReactNode }) {
  const router = useRouter()
  const [cart, setCart] = useState(initialCart)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // The layout re-renders with a fresh server cart after router.refresh() or a checkout redirect.
  const [syncedInitialCart, setSyncedInitialCart] = useState(initialCart)
  if (initialCart !== syncedInitialCart) {
    setSyncedInitialCart(initialCart)
    setCart(initialCart)
  }

  // Other tabs may have changed the server cart; resync when this tab becomes visible again.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => document.removeEventListener("visibilitychange", onVisible)
  }, [router])

  const run = useCallback(
    (action: () => Promise<ActionResult<Cart>>) =>
      new Promise<boolean>((resolve) => {
        startTransition(async () => {
          const result = await action()
          if (result.ok) {
            setCart(result.data)
            setError(null)
          } else {
            setError(result.error)
          }
          resolve(result.ok)
        })
      }),
    []
  )

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      isPending,
      error,
      addItem: (productId) => run(() => addToCart(productId)),
      updateQuantity: (lineId, quantity) => run(() => updateCartLine(lineId, quantity)),
      removeLine: (lineId) => run(() => removeCartLine(lineId)),
      clear: () => run(() => clearCart()),
    }),
    [cart, isPending, error, run]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
