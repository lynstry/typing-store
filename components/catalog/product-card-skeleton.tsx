export function ProductCardSkeleton() {
  return (
    <div className="surface flex flex-col overflow-hidden" aria-hidden>
      <div className="aspect-square animate-pulse bg-muted/30" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-6 w-3/4 animate-pulse rounded-lg bg-muted/30" />
        <div className="h-8 w-1/4 animate-pulse rounded-lg bg-muted/30" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-muted/30" />
      </div>
    </div>
  )
}
