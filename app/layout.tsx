import type { ReactNode } from "react"
import type { Metadata, Viewport } from "next"
import { Outfit } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "@/styles/globals.css"
import { CartProvider } from "@/components/cart/cart-provider"
import { Header } from "@/components/layout/header"
import { getCurrentCart } from "@/lib/cart"

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
})

export const metadata: Metadata = {
  title: "Typing Store",
  description: "Best budget gear for your setup.",
}

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Rendering the cart on the server means the badge and checkout never flash an empty state.
  const cart = await getCurrentCart()

  return (
    <html lang="en" className="dark">
      <body className={`${outfit.variable} app-background font-sans antialiased`}>
        <CartProvider initialCart={cart}>
          <Header />
          <div className="relative z-10">{children}</div>
        </CartProvider>
        <Analytics />
      </body>
    </html>
  )
}
