"use client"

import { Suspense, useCallback, useState } from "react"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { useCart } from "@/components/cart/cart-provider"
import { CartSheet } from "@/components/cart/cart-sheet"
import { SearchForm } from "@/components/layout/search-form"

export function Header() {
  const { cart } = useCart()
  const [isCartOpen, setIsCartOpen] = useState(false)
  const closeCart = useCallback(() => setIsCartOpen(false), [])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/50 backdrop-blur-md">
        <div className="container mx-auto flex h-20 items-center justify-between gap-4 px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80">
            <div className="flex size-8 items-center justify-center rounded-lg bg-foreground">
              <span className="text-xl font-bold text-background">T</span>
            </div>
            <span className="hidden text-xl font-bold uppercase tracking-tighter sm:block">Typing Store</span>
          </Link>

          <Suspense>
            <SearchForm />
          </Suspense>

          <button
            onClick={() => setIsCartOpen(true)}
            className="icon-button group relative p-2"
            aria-label={`Open cart, ${cart.itemsCount} items`}
          >
            <ShoppingBag className="size-6 transition-transform group-hover:scale-110" />
            {cart.itemsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full border-2 border-background bg-foreground text-[10px] font-bold text-background">
                {cart.itemsCount}
              </span>
            )}
          </button>
        </div>
      </header>
      <CartSheet isOpen={isCartOpen} onClose={closeCart} />
    </>
  )
}
