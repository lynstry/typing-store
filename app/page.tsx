import { getProducts } from "@/lib/api/products"
import { isApiError } from "@/lib/api/errors"
import type { Paginated, Product } from "@/types"
import { CatalogHero } from "@/components/catalog/catalog-hero"
import { CatalogMessage, ProductGrid } from "@/components/catalog/product-grid"
import { Pagination } from "@/components/catalog/pagination"
import { ProductCard } from "@/components/catalog/product-card"

// Cards per row on the widest breakpoint; their images are above the fold.
const FIRST_ROW = 4

interface HomeProps {
  searchParams: Promise<{ search?: string; page?: string }>
}

async function loadCatalog(search: string | undefined, page: number): Promise<Paginated<Product> | null> {
  try {
    return await getProducts({ search, page })
  } catch (error) {
    if (!isApiError(error) || !error.isUnavailable) throw error
    console.error("Catalog unavailable:", error.message)
    return null
  }
}

export default async function Home({ searchParams }: HomeProps) {
  const { search, page: pageParam } = await searchParams
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1)
  const catalog = await loadCatalog(search, page)

  const subtitle =
    catalog && search
      ? `Found ${catalog.total} product${catalog.total === 1 ? "" : "s"}`
      : "Best budget gear for your setup."

  return (
    <main className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-12">
        <CatalogHero title={search ? `Results for "${search}"` : "Typing Store"} subtitle={subtitle} />

        {!catalog ? (
          <CatalogMessage>The catalog is temporarily unavailable. Please try again later.</CatalogMessage>
        ) : catalog.items.length === 0 ? (
          <CatalogMessage>
            {search ? "No products match your search. Try different keywords." : "No products yet."}
          </CatalogMessage>
        ) : (
          <>
            <ProductGrid>
              {catalog.items.map((product, index) => (
                <ProductCard key={product.id} product={product} eagerImage={index < FIRST_ROW} />
              ))}
            </ProductGrid>
            <Pagination page={catalog.page} lastPage={catalog.lastPage} search={search} />
          </>
        )}
      </div>
    </main>
  )
}
