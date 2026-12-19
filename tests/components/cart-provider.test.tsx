import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { ActionResult, Cart } from "@/types"
import { cart } from "../helpers"

const mocks = vi.hoisted(() => ({
  addToCart: vi.fn<(productId: number) => Promise<ActionResult<Cart>>>(),
  refresh: vi.fn(),
}))
vi.mock("@/lib/actions/cart", () => ({
  addToCart: mocks.addToCart,
  updateCartLine: vi.fn(),
  removeCartLine: vi.fn(),
  clearCart: vi.fn(),
}))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mocks.refresh, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

import { CartProvider } from "@/components/cart/cart-provider"
import { Header } from "@/components/layout/header"
import { ProductCard } from "@/components/catalog/product-card"

const emptyCart = cart({ lines: [], itemsCount: 0, total: { amount: 0, currency: "UAH" } })
const product = {
  id: 1,
  slug: "kb-1",
  name: "Keyboard 1",
  price: { amount: 120000, currency: "UAH" },
  imageUrl: null,
  category: null,
  inStock: true,
}

function renderStore(initialCart: Cart) {
  return render(
    <CartProvider initialCart={initialCart}>
      <Header />
      <ProductCard product={product} />
    </CartProvider>
  )
}

const cartButton = () => screen.getByRole("button", { name: /open cart/i })

describe("CartProvider", () => {
  beforeEach(() => {
    mocks.addToCart.mockReset()
    mocks.refresh.mockReset()
  })

  it("renders the server cart immediately, without a loading state", () => {
    renderStore(cart())
    expect(cartButton()).toHaveAccessibleName("Open cart, 2 items")
  })

  it("replaces the cart with the server response after adding", async () => {
    mocks.addToCart.mockResolvedValue({ ok: true, data: cart({ itemsCount: 3 }) })
    renderStore(emptyCart)

    await userEvent.click(screen.getByRole("button", { name: /add to cart/i }))

    await waitFor(() => expect(cartButton()).toHaveAccessibleName("Open cart, 3 items"))
    expect(mocks.addToCart).toHaveBeenCalledWith(1)
    expect(screen.getByRole("button", { name: /added/i })).toBeInTheDocument()
  })

  it("keeps the cart and shows the error when adding fails", async () => {
    mocks.addToCart.mockResolvedValue({ ok: false, error: "The store is temporarily unavailable." })
    renderStore(emptyCart)

    await userEvent.click(screen.getByRole("button", { name: /add to cart/i }))

    expect(await screen.findByRole("button", { name: /could not add/i })).toBeInTheDocument()
    expect(cartButton()).toHaveAccessibleName("Open cart, 0 items")
    expect(screen.getByRole("alert")).toHaveTextContent("The store is temporarily unavailable.")
  })

  it("adopts a new server cart when the layout re-renders", () => {
    const { rerender } = renderStore(cart())

    rerender(
      <CartProvider initialCart={cart({ itemsCount: 7 })}>
        <Header />
      </CartProvider>
    )

    expect(cartButton()).toHaveAccessibleName("Open cart, 7 items")
  })

  it("refreshes from the server when the tab becomes visible again", () => {
    renderStore(cart())

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })

    expect(mocks.refresh).toHaveBeenCalledTimes(1)
  })
})
