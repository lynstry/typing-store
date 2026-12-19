// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { getProducts } from "@/lib/api/products"
import { addCartItem } from "@/lib/api/cart"
import { API_URL, cartDto, jsonResponse, lastRequest, mockFetch, productDto } from "../helpers"

describe("API endpoints", () => {
  let fetchMock: ReturnType<typeof mockFetch>

  beforeEach(() => {
    vi.stubEnv("API_URL", API_URL)
    fetchMock = mockFetch()
  })

  it("getProducts maps a Laravel paginated resource to domain models", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: [productDto(), productDto({ id: 2, image_url: null, category: null, in_stock: false })],
        links: {},
        meta: { current_page: 2, last_page: 5, per_page: 20, total: 90 },
      })
    )

    const result = await getProducts({ search: "  kb  ", page: 2 })

    expect(lastRequest(fetchMock).url.search).toBe("?search=kb&page=2&per_page=20")
    expect(result).toMatchObject({ page: 2, lastPage: 5, perPage: 20, total: 90 })
    expect(result.items[0]).toEqual({
      id: 1,
      slug: "kb-1",
      name: "Keyboard 1",
      price: { amount: 120000, currency: "UAH" },
      imageUrl: "http://api.test/storage/products/1.jpg",
      category: { id: 3, slug: "keyboards", name: "Keyboards" },
      inStock: true,
    })
    expect(result.items[1]).toMatchObject({ imageUrl: null, category: null, inStock: false })
  })

  it("getProducts uses the tagged catalog cache", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: [], meta: { current_page: 1, last_page: 1, per_page: 20, total: 0 } }))

    await getProducts()

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ next: { revalidate: 60, tags: ["products"] } })
  })

  it("cart requests are never cached and map the cart", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: cartDto({ token: "new-token" }) }, 201))

    const result = await addCartItem(null, 1, 2)

    const request = lastRequest(fetchMock)
    expect(request.url.pathname).toBe("/api/v1/cart/items")
    expect(request.body).toEqual({ product_id: 1, quantity: 2 })
    expect(request.headers.has("x-cart-token")).toBe(false)
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: "no-store" })
    expect(result.token).toBe("new-token")
    expect(result.cart.lines[0]).toMatchObject({ id: 10, quantity: 2, lineTotal: { amount: 240000, currency: "UAH" } })
  })
})
