import type { ReactNode } from "react"

export function ProductGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
}

export function CatalogMessage({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-border bg-card/20 py-32 text-center">
      <p className="text-xl text-muted-foreground">{children}</p>
    </div>
  )
}
