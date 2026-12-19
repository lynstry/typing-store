"use client"

import { formatMoney } from "@/lib/money"
import { useCart } from "@/components/cart/cart-provider"
import { ProductImage } from "@/components/ui/product-image"

export function OrderSummary() {
  const { cart } = useCart()

  return (
    <aside className="surface h-fit p-8 lg:sticky lg:top-32">
      <h2 className="mb-6 text-xl font-bold">Order Summary</h2>
      <div className="mb-6 space-y-6">
        {cart.lines.map((line) => (
          <div key={line.id} className="flex gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
              <ProductImage src={line.product.imageUrl} alt={line.product.name} sizes="64px" />
            </div>
            <div className="flex-1">
              <h3 className="line-clamp-1 text-sm font-medium">{line.product.name}</h3>
              <p className="text-xs text-muted-foreground">Qty: {line.quantity}</p>
            </div>
            <p className="text-sm font-bold">{formatMoney(line.lineTotal)}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4 border-t border-border pt-6">
        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span>Calculated by the store</span>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-xl font-bold">
          <span>Total</span>
          <span>{formatMoney(cart.total)}</span>
        </div>
      </div>
    </aside>
  )
}
