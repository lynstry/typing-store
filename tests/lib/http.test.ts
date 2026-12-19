// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { apiFetch } from "@/lib/api/http"
import { ApiError } from "@/lib/api/errors"
import { API_URL, jsonResponse, lastRequest, mockFetch } from "../helpers"

describe("apiFetch", () => {
  let fetchMock: ReturnType<typeof mockFetch>

  beforeEach(() => {
    vi.stubEnv("API_URL", `${API_URL}/`)
    fetchMock = mockFetch()
  })

  it("prefixes /api/v1, drops empty query params and asks for JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }))

    await apiFetch("/products", { query: { search: "", page: 2, category: undefined, in_stock: true } })

    const request = lastRequest(fetchMock)
    expect(request.url.href).toBe(`${API_URL}/api/v1/products?page=2&in_stock=true`)
    expect(request.headers.get("accept")).toBe("application/json")
    expect(request.headers.has("content-type")).toBe(false)
  })

  it("sends JSON body, cart token and idempotency key", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ data: {} }, 201))

    await apiFetch("/checkout", { method: "POST", body: { a: 1 }, cartToken: "tok", idempotencyKey: "key" })

    const request = lastRequest(fetchMock)
    expect(request.method).toBe("POST")
    expect(request.body).toEqual({ a: 1 })
    expect(request.headers.get("content-type")).toBe("application/json")
    expect(request.headers.get("x-cart-token")).toBe("tok")
    expect(request.headers.get("idempotency-key")).toBe("key")
  })

  it("maps Laravel validation errors", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ message: "The given data was invalid.", errors: { "customer.email": ["Bad email"] } }, 422)
    )

    const error = await apiFetch<never>("/checkout", { method: "POST", body: {} }).catch((e: ApiError) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 422, message: "The given data was invalid.", isUnavailable: false })
    expect(error.fieldErrors).toEqual({ "customer.email": ["Bad email"] })
  })

  it("treats 5xx with a non-JSON body as unavailable", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502, statusText: "Bad Gateway" }))

    const error = await apiFetch("/products").catch((e) => e)

    expect(error).toMatchObject({ status: 502, message: "Bad Gateway", isUnavailable: true })
  })

  it("reports network failures as status 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"))

    const error = await apiFetch("/products").catch((e) => e)

    expect(error).toMatchObject({ status: 0, isUnavailable: true })
  })

  it("fails fast without API_URL", async () => {
    vi.stubEnv("API_URL", "")

    await expect(apiFetch("/products")).rejects.toMatchObject({ status: 0 })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns undefined for 204", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await expect(apiFetch("/cart", { method: "DELETE" })).resolves.toBeUndefined()
  })
})
