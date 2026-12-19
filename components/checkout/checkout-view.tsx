"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronLeft, ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/cart-provider"
import { CheckoutForm } from "@/components/checkout/checkout-form"
import { OrderSummary } from "@/components/checkout/order-summary"

export function CheckoutView({ idempotencyKey: initialKey }: { idempotencyKey: string }) {
  // router.refresh() (e.g. on tab focus) re-renders the page with a new key; a retry must reuse the first one.
  // Held here rather than in the form, which unmounts whenever the refreshed cart comes back empty.
  const [idempotencyKey] = useState(initialKey)
  const { cart } = useCart()

  if (cart.lines.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <ShoppingBag className="mb-4 size-16 opacity-20" />
        <h1 className="mb-4 text-2xl font-bold">Your cart is empty</h1>
        <Link href="/" className="btn-primary rounded-full px-6 py-3">
          Return to Shop
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-12 pt-24">
      <div className="container mx-auto max-w-6xl px-4">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
          <ChevronLeft className="size-4" />
          Continue Shopping
        </Link>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h1 className="mb-8 text-3xl font-bold">Checkout</h1>
            <CheckoutForm idempotencyKey={idempotencyKey} />
          </div>
          <OrderSummary />
        </div>
      </div>
    </div>
  )
}
