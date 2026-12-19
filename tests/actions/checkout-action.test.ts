// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { API_URL, createCookieJar, jsonResponse, lastRequest, mockFetch } from "../helpers"

const mocks = vi.hoisted(() => ({
  jar: null as null | ReturnType<typeof import("../helpers").createCookieJar>,
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw Object.assign(new Error("NEXT_REDIRECT"), { url })
  }),
}))
vi.mock("next/headers", () => ({ cookies: async () => mocks.jar!.api }))
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }))

import { placeOrder } from "@/lib/actions/checkout"
import { CART_TOKEN_COOKIE } from "@/lib/cart-token"
import { initialCheckoutState } from "@/lib/checkout-form"

const KEY = "3f1c2b9a-8d4e-4f6a-9b7c-1a2b3c4d5e6f"

function form(overrides: Record<string, string> = {}) {
  const data = new FormData()
  const values = {
    firstName: " Jane ",
    lastName: "Roe",
    email: "jane@example.com",
    address: "Main 1",
    city: "Kyiv",
    postcode: "01001",
    idempotencyKey: KEY,
    ...overrides,
  }
  for (const [name, value] of Object.entries(values)) data.set(name, value)
  return data
}

const orderResponse = () =>
  jsonResponse({ data: { id: 7, number: "TS-0007", status: "pending", total: { amount: 240000, currency: "UAH" } } }, 201)

describe("placeOrder", () => {
  let fetchMock: ReturnType<typeof mockFetch>

  beforeEach(() => {
    vi.stubEnv("API_URL", API_URL)
    vi.spyOn(console, "error").mockImplementation(() => {})
    fetchMock = mockFetch()
    mocks.jar = createCookieJar({ [CART_TOKEN_COOKIE]: "token-1" })
    mocks.revalidatePath.mockClear()
    mocks.redirect.mockClear()
  })

  it("creates the order from the server cart, then clears the cart and redirects", async () => {
    fetchMock.mockResolvedValue(orderResponse())

    await expect(placeOrder(initialCheckoutState, form())).rejects.toMatchObject({ url: "/thank-you?order=TS-0007" })

    const request = lastRequest(fetchMock)
    expect(request.url.pathname).toBe("/api/v1/checkout")
    expect(request.headers.get("idempotency-key")).toBe(KEY)
    expect(request.headers.get("x-cart-token")).toBe("token-1")
    expect(request.body).toEqual({
      customer: { first_name: "Jane", last_name: "Roe", email: "jane@example.com" },
      shipping_address: { line1: "Main 1", city: "Kyiv", postcode: "01001", country: "UA" },
      payment_method: "bank_transfer",
    })
    expect(request.body).not.toHaveProperty("items")
    expect(mocks.jar!.store.has(CART_TOKEN_COOKIE)).toBe(false)
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout")
  })

  it("validates locally and keeps the entered values", async () => {
    const state = await placeOrder(initialCheckoutState, form({ email: "nope", city: "" }))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(state.fieldErrors).toEqual({ email: "Enter a valid email", city: "Required" })
    expect(state.values).toMatchObject({ firstName: "Jane", email: "nope" })
  })

  it("maps backend validation errors onto form fields", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          message: "The given data was invalid.",
          errors: { "shipping_address.postcode": ["Unknown postcode."], cart: ["Keyboard 1 is out of stock."] },
        },
        422
      )
    )

    const state = await placeOrder(initialCheckoutState, form())

    expect(state.fieldErrors).toEqual({ postcode: "Unknown postcode." })
    expect(state.message).toBe("Keyboard 1 is out of stock.")
    expect(mocks.jar!.store.get(CART_TOKEN_COOKIE)).toBe("token-1")
    expect(mocks.redirect).not.toHaveBeenCalled()
  })

  it.each([
    ["a network failure or timeout", () => Promise.reject(new TypeError("fetch failed"))],
    ["a 5xx", async () => jsonResponse({ message: "Server Error" }, 500)],
    ["an unreadable success response", async () => new Response("<html>", { status: 201 })],
  ])("does not claim the order failed after %s", async (_, respond) => {
    fetchMock.mockImplementation(respond)

    const state = await placeOrder(initialCheckoutState, form())

    expect(state.message).toMatch(/couldn't confirm your order/)
    expect(state.message).not.toMatch(/not placed/)
    expect(mocks.jar!.store.get(CART_TOKEN_COOKIE)).toBe("token-1")
  })

  it("asks to wait while the first attempt is still being processed", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Conflict" }, 409))

    const state = await placeOrder(initialCheckoutState, form())

    expect(state.message).toMatch(/still being processed/)
    expect(mocks.jar!.store.get(CART_TOKEN_COOKIE)).toBe("token-1")
  })

  it("refuses to submit without a cart or with a malformed idempotency key", async () => {
    expect((await placeOrder(initialCheckoutState, form({ idempotencyKey: "x" }))).message).toMatch(/reload/)

    mocks.jar = createCookieJar()
    expect((await placeOrder(initialCheckoutState, form())).message).toBe("Your cart is empty.")
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
