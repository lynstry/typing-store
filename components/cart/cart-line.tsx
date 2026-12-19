"use client"

import { Minus, Plus, Trash2 } from "lucide-react"
import type { CartLine as CartLineModel } from "@/types"
import { formatMoney } from "@/lib/money"
import { ProductImage } from "@/components/ui/product-image"
import { useCart } from "@/components/cart/cart-provider"

export function CartLine({ line }: { line: CartLineModel }) {
  const { updateQuantity, removeLine, isPending } = useCart()

  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-muted/20 p-3">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
        <ProductImage src={line.product.imageUrl} alt={line.product.name} sizes="80px" />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-medium text-foreground">{line.product.name}</h4>
        <p className="text-sm text-muted-foreground">{formatMoney(line.unitPrice)}</p>

        <div className="mt-2 flex items-center gap-2">
          <button
            onClick={() => updateQuantity(line.id, line.quantity - 1)}
            disabled={isPending}
            className="icon-button size-7 bg-muted/50"
            aria-label={`Decrease quantity of ${line.product.name}`}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center font-medium" aria-live="polite">{line.quantity}</span>
          <button
            onClick={() => updateQuantity(line.id, line.quantity + 1)}
            disabled={isPending}
            className="icon-button size-7 bg-muted/50"
            aria-label={`Increase quantity of ${line.product.name}`}
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <button
        onClick={() => removeLine(line.id)}
        disabled={isPending}
        className="icon-button h-fit p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
        aria-label={`Remove ${line.product.name}`}
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  )
}
