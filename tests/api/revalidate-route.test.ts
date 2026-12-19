// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }))
vi.mock("next/cache", () => ({ revalidateTag }))

import { POST } from "@/app/api/revalidate/route"

function request(body: unknown, secret?: string) {
  return new NextRequest("http://localhost/api/revalidate", {
    method: "POST",
    headers: secret ? { "x-revalidate-secret": secret } : {},
    body: JSON.stringify(body),
  })
}

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    vi.stubEnv("REVALIDATE_SECRET", "s3cret")
    revalidateTag.mockClear()
  })

  it("revalidates allowed tags", async () => {
    const response = await POST(request({ tags: ["products"] }, "s3cret"))

    expect(response.status).toBe(200)
    expect(revalidateTag).toHaveBeenCalledWith("products", "max")
  })

  it.each([undefined, "wrong", "s3cret-but-longer"])("rejects secret %s", async (secret) => {
    const response = await POST(request({ tags: ["products"] }, secret))
    expect(response.status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it("rejects requests when no secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "")
    expect((await POST(request({ tags: ["products"] }, ""))).status).toBe(401)
  })

  it.each([{}, { tags: [] }, { tags: ["users"] }, { tags: "products" }])("rejects body %j", async (body) => {
    const response = await POST(request(body, "s3cret"))
    expect(response.status).toBe(422)
    expect(revalidateTag).not.toHaveBeenCalled()
  })
})
