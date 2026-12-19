import "server-only"
import { cookies } from "next/headers"

export const CART_TOKEN_COOKIE = "cart_token"
const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function readCartToken(): Promise<string | null> {
  return (await cookies()).get(CART_TOKEN_COOKIE)?.value || null
}

/** Only callable from Server Actions / Route Handlers: Server Components can't set cookies. */
export async function writeCartToken(token: string): Promise<void> {
  ;(await cookies()).set(CART_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  })
}

export async function clearCartToken(): Promise<void> {
  ;(await cookies()).delete(CART_TOKEN_COOKIE)
}
