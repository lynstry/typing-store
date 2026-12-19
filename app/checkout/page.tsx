import { randomUUID } from "node:crypto"
import type { Metadata } from "next"
import { CheckoutView } from "@/components/checkout/checkout-view"

export const metadata: Metadata = { title: "Checkout | Typing Store" }

export default function CheckoutPage() {
  // One key per checkout page view, generated on the server so it is stable across hydration.
  return <CheckoutView idempotencyKey={randomUUID()} />
}
