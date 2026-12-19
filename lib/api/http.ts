import "server-only"
import { ApiError, type FieldErrors } from "@/lib/api/errors"

const API_PREFIX = "/api/v1"
const TIMEOUT_MS = 8000

type QueryValue = string | number | boolean | null | undefined

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  query?: Record<string, QueryValue>
  body?: unknown
  cartToken?: string | null
  idempotencyKey?: string
  cache?: RequestCache
  next?: { revalidate?: number | false; tags?: string[] }
}

interface LaravelErrorBody {
  message?: string
  errors?: FieldErrors
}

export function apiBaseUrl(): string | null {
  return process.env.API_URL?.replace(/\/+$/, "") || null
}

/**
 * Server-side JSON client for the Laravel API. Speaks Laravel's conventions:
 * `Accept: application/json` (so validation failures come back as 422 JSON, not redirects)
 * and `{ message, errors }` error bodies.
 */
export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const baseUrl = apiBaseUrl()
  if (!baseUrl) throw new ApiError(0, "API_URL is not configured")

  const url = new URL(`${baseUrl}${API_PREFIX}${path}`)
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value))
  }

  const headers: Record<string, string> = { Accept: "application/json" }
  if (options.body !== undefined) headers["Content-Type"] = "application/json"
  if (options.cartToken) headers["X-Cart-Token"] = options.cartToken
  if (options.idempotencyKey) headers["Idempotency-Key"] = options.idempotencyKey

  let response: Response
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: options.cache,
      next: options.next,
    })
  } catch (error) {
    throw new ApiError(0, "Backend is unreachable", {}, { cause: error })
  }

  if (response.status === 204) return undefined as T

  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const body = (payload ?? {}) as LaravelErrorBody
    throw new ApiError(response.status, body.message || response.statusText || "Request failed", body.errors ?? {})
  }
  return payload as T
}
