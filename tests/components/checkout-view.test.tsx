import { render } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { Cart } from "@/types"
import { cart } from "../helpers"

const mocks = vi.hoisted(() => ({ cart: null as null | Cart }))
vi.mock("@/components/cart/cart-provider", () => ({ useCart: () => ({ cart: mocks.cart }) }))
vi.mock("@/lib/actions/checkout", () => ({ placeOrder: vi.fn() }))

import { CheckoutView } from "@/components/checkout/checkout-view"

const sentKey = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>("input[name=idempotencyKey]")?.value

describe("CheckoutView", () => {
  it("keeps the first idempotency key across server re-renders, even if the cart briefly looks empty", () => {
    mocks.cart = cart()
    const { container, rerender } = render(<CheckoutView idempotencyKey="first" />)

    rerender(<CheckoutView idempotencyKey="second" />)
    expect(sentKey(container)).toBe("first")

    mocks.cart = cart({ lines: [], itemsCount: 0 })
    rerender(<CheckoutView idempotencyKey="third" />)
    mocks.cart = cart()
    rerender(<CheckoutView idempotencyKey="fourth" />)

    expect(sentKey(container)).toBe("first")
  })
})
