import { vi } from "vitest"
import type { CartDto, ProductDto } from "@/lib/api/dto"
import type { Cart } from "@/types"

export const API_URL = "http://api.test"

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

/** Replaces global fetch; returns the mock so tests can queue responses and inspect requests. */
export function mockFetch() {
  const fetchMock = vi.fn<typeof fetch>()
  vi.stubGlobal("fetch", fetchMock)
  return fetchMock
}

export function lastRequest(fetchMock: ReturnType<typeof mockFetch>, index = -1) {
  const call = fetchMock.mock.calls.at(index)
  if (!call) throw new Error("fetch was not called")
  const [input, init] = call
  return {
    url: new URL(String(input)),
    method: init?.method ?? "GET",
    headers: new Headers(init?.headers),
    body: init?.body ? JSON.parse(String(init.body)) : undefined,
  }
}

/** In-memory stand-in for next/headers cookies(). */
export function createCookieJar(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial))
  const options = new Map<string, Record<string, unknown>>()
  return {
    store,
    options,
    api: {
      get: (name: string) => (store.has(name) ? { name, value: store.get(name)! } : undefined),
      set: (name: string, value: string, opts: Record<string, unknown> = {}) => {
        store.set(name, value)
        options.set(name, opts)
      },
      delete: (name: string) => {
        store.delete(name)
      },
    },
  }
}

export const productDto = (overrides: Partial<ProductDto> = {}): ProductDto => ({
  id: 1,
  slug: "kb-1",
  name: "Keyboard 1",
  price: { amount: 120000, currency: "UAH" },
  image_url: "http://api.test/storage/products/1.jpg",
  category: { id: 3, slug: "keyboards", name: "Keyboards" },
  in_stock: true,
  ...overrides,
})

export const cartDto = (overrides: Partial<CartDto> = {}): CartDto => ({
  token: "token-1",
  items: [
    {
      id: 10,
      product: { id: 1, slug: "kb-1", name: "Keyboard 1", image_url: null },
      unit_price: { amount: 120000, currency: "UAH" },
      quantity: 2,
      line_total: { amount: 240000, currency: "UAH" },
    },
  ],
  items_count: 2,
  total: { amount: 240000, currency: "UAH" },
  ...overrides,
})

export const cart = (overrides: Partial<Cart> = {}): Cart => ({
  lines: [
    {
      id: 10,
      product: { id: 1, slug: "kb-1", name: "Keyboard 1", imageUrl: null },
      unitPrice: { amount: 120000, currency: "UAH" },
      quantity: 2,
      lineTotal: { amount: 240000, currency: "UAH" },
    },
  ],
  itemsCount: 2,
  total: { amount: 240000, currency: "UAH" },
  ...overrides,
})
