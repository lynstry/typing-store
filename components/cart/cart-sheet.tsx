"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ShoppingBag, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatMoney } from "@/lib/money"
import { useCart } from "@/components/cart/cart-provider"
import { CartLine } from "@/components/cart/cart-line"

interface CartSheetProps {
  isOpen: boolean
  onClose: () => void
}

export function CartSheet({ isOpen, onClose }: CartSheetProps) {
  const { cart, error, isPending, clear } = useCart()

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [isOpen, onClose])

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/60 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        // inert keeps the off-screen sheet out of the tab order while closed.
        inert={!isOpen}
        className={cn(
          "fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-card",
          "transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-xl font-bold text-foreground">Cart ({cart.itemsCount})</h2>
          <button onClick={onClose} className="icon-button p-2" aria-label="Close cart">
            <X className="size-6" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mx-6 mt-4 rounded-xl bg-destructive/15 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {cart.lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
              <ShoppingBag className="mb-4 size-16 opacity-50" strokeWidth={1} />
              <p className="text-lg font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm">Add some items to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.lines.map((line) => (
                <CartLine key={line.id} line={line} />
              ))}
            </div>
          )}
        </div>

        {cart.lines.length > 0 && (
          <div className="space-y-4 border-t border-border p-6">
            <div className="flex justify-between text-lg font-bold text-foreground">
              <span>Total</span>
              <span>{formatMoney(cart.total)}</span>
            </div>
            <Link href="/checkout" onClick={onClose} className="btn-primary w-full py-4">
              Checkout Now
            </Link>
            <button
              onClick={clear}
              disabled={isPending}
              className="w-full py-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  )
}
