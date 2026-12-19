import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"
import { NextResponse, type NextRequest } from "next/server"
import { PRODUCTS_CACHE_TAG } from "@/lib/api/products"

const ALLOWED_TAGS = new Set([PRODUCTS_CACHE_TAG])

function secretMatches(provided: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || !provided) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Called by the backend after catalog changes so cached pages don't wait for their TTL:
 * POST /api/revalidate, header X-Revalidate-Secret, body { "tags": ["products"] }.
 */
export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const body: unknown = await request.json().catch(() => null)
  const tags = (body as { tags?: unknown } | null)?.tags
  if (!Array.isArray(tags) || tags.length === 0 || !tags.every((tag) => typeof tag === "string" && ALLOWED_TAGS.has(tag))) {
    return NextResponse.json({ message: `tags must be a non-empty subset of: ${[...ALLOWED_TAGS].join(", ")}` }, { status: 422 })
  }

  for (const tag of tags) revalidateTag(tag, "max")
  return NextResponse.json({ revalidated: tags })
}
