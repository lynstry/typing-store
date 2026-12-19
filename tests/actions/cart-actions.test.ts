// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { API_URL, cartDto, createCookieJar, jsonResponse, lastRequest, mockFetch } from "../helpers"

const jar = vi.hoisted(() => ({ current: null as null | ReturnType<typeof import("../helpers").createCookieJar> }))
vi.mock("next/headers", () => ({ cookies: async () => jar.current!.api }))

import { addToCart, clearCart, updateCartLine } from "@/lib/actions/cart"
import { CART_TOKEN_COOKIE } from "@/lib/cart-token"

describe("cart server actions", () => {
  let fetchMock: ReturnType<typeof mockFetch>

  beforeEach(() => {
    vi.stubEnv("API_URL", API_URL)
    vi.spyOn(console, "error").mockImplementation(() => {})
    fetchMock = mockFetch()
    jar.current = createCookieJar()
  })

  it("creates a cart on first add and stores its token in an httpOnly cookie", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: cartDto({ token: "fresh" }) }, 201))

    const result = await addToCart(1)

    expect(result).toMatchObject({ ok: true, data: { itemsCount: 2 } })
    expect(lastRequest(fetchMock).headers.has("x-cart-token")).toBe(false)
    expect(jar.current!.store.get(CART_TOKEN_COOKIE)).toBe("fresh")
    expect(jar.current!.options.get(CART_TOKEN_COOKIE)).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" })
  })

  it("sends the existing token and does not rewrite an unchanged cookie", async () => {
    jar.current = createCookieJar({ [CART_TOKEN_COOKIE]: "token-1" })
    fetchMock.mockResolvedValue(jsonResponse({ data: cartDto({ token: "token-1" }) }))

    await addToCart(1)

    expect(lastRequest(fetchMock).headers.get("x-cart-token")).toBe("token-1")
    expect(jar.current!.options.has(CART_TOKEN_COOKIE)).toBe(false)
  })

  it.each([
    ["a non-integer product id", () => addToCart(1.5)],
    ["a negative product id", () => addToCart(-1)],
    ["a quantity above the limit", () => addToCart(1, 1000)],
    ["a negative quantity", () => updateCartLine(10, -1)],
  ])("rejects %s without calling the backend", async (_, call) => {
    const result = await call()
    expect(result.ok).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("quantity 0 removes the line", async () => {
    jar.current = createCookieJar({ [CART_TOKEN_COOKIE]: "token-1" })
    fetchMock.mockResolvedValue(jsonResponse({ data: cartDto({ items: [], items_count: 0 }) }))

    await updateCartLine(10, 0)

    expect(lastRequest(fetchMock)).toMatchObject({ method: "DELETE" })
    expect(lastRequest(fetchMock).url.pathname).toBe("/api/v1/cart/items/10")
  })

  it("drops an expired token when the backend no longer knows the cart", async () => {
    jar.current = createCookieJar({ [CART_TOKEN_COOKIE]: "stale" })
    fetchMock.mockResolvedValue(jsonResponse({ message: "Cart not found." }, 404))

    const result = await updateCartLine(10, 3)

    expect(result).toEqual({ ok: false, error: "Your cart has expired. Please add the items again." })
    expect(jar.current!.store.has(CART_TOKEN_COOKIE)).toBe(false)
  })

  it("returns a friendly message when the backend is down", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"))

    const result = await addToCart(1)

    expect(result).toEqual({ ok: false, error: "The store is temporarily unavailable. Please try again later." })
  })

  it("surfaces the first validation message (e.g. out of stock)", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Invalid", errors: { quantity: ["Only 1 left in stock."] } }, 422))

    expect(await addToCart(1, 5)).toEqual({ ok: false, error: "Only 1 left in stock." })
  })

  it("clearCart deletes the server cart and the cookie", async () => {
    jar.current = createCookieJar({ [CART_TOKEN_COOKIE]: "token-1" })
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    const result = await clearCart()

    expect(lastRequest(fetchMock)).toMatchObject({ method: "DELETE" })
    expect(result).toMatchObject({ ok: true, data: { lines: [], itemsCount: 0 } })
    expect(jar.current!.store.has(CART_TOKEN_COOKIE)).toBe(false)
  })
})
