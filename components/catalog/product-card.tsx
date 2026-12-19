"use client"

import { useState } from "react"
import { Check, Plus } from "lucide-react"
import type { Product } from "@/types"
import { cn } from "@/lib/utils"
import { formatMoney } from "@/lib/money"
import { useCart } from "@/components/cart/cart-provider"
import { ProductImage } from "@/components/ui/product-image"

type AddState = "idle" | "adding" | "added" | "failed"

const FEEDBACK_MS = 1200

export function ProductCard({ product, eagerImage = false }: { product: Product; eagerImage?: boolean }) {
  const { addItem } = useCart()
  const [state, setState] = useState<AddState>("idle")

  const handleAdd = async () => {
    setState("adding")
    const ok = await addItem(product.id)
    setState(ok ? "added" : "failed")
    setTimeout(() => setState("idle"), FEEDBACK_MS)
  }

  return (
    <article className="surface group relative flex flex-col overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1 hover:border-ring/40">
      <div className="relative aspect-square overflow-hidden bg-muted/20">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          eager={eagerImage}
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {product.category && (
          <span className="absolute left-3 top-3 rounded-full border border-border bg-background/80 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {product.category.name}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 p-5">
        <div className="space-y-1">
          <h3 className="line-clamp-1 text-lg font-medium text-foreground/90">{product.name}</h3>
          <p className="text-2xl font-bold text-foreground">{formatMoney(product.price)}</p>
        </div>

        <button
          onClick={handleAdd}
          disabled={!product.inStock || state === "adding"}
          className={cn("btn-primary w-full py-3 text-sm uppercase", state === "failed" && "bg-destructive text-white")}
        >
          {!product.inStock ? (
            "Out of stock"
          ) : state === "added" ? (
            <><Check className="size-5" /> Added</>
          ) : state === "failed" ? (
            "Could not add"
          ) : (
            <><Plus className="size-5" /> Add to Cart</>
          )}
        </button>
      </div>
    </article>
  )
}
