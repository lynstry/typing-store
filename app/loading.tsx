import { CatalogHero } from "@/components/catalog/catalog-hero"
import { ProductCardSkeleton } from "@/components/catalog/product-card-skeleton"
import { ProductGrid } from "@/components/catalog/product-grid"

export default function Loading() {
  return (
    <main className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-12">
        <CatalogHero title="Typing Store" subtitle="Best budget gear for your setup." />
        <ProductGrid>
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </ProductGrid>
      </div>
    </main>
  )
}
