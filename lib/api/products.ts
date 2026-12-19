import "server-only"
import type { Paginated, Product } from "@/types"
import type { PaginatedDto, ProductDto } from "@/lib/api/dto"
import { apiFetch } from "@/lib/api/http"
import { toPaginated, toProduct } from "@/lib/api/mappers"
import { CATALOG_PAGE_SIZE } from "@/lib/config"

export const PRODUCTS_CACHE_TAG = "products"

export interface ProductQuery {
  search?: string
  page?: number
}

export async function getProducts({ search, page = 1 }: ProductQuery = {}): Promise<Paginated<Product>> {
  const dto = await apiFetch<PaginatedDto<ProductDto>>("/products", {
    query: { search: search?.trim(), page, per_page: CATALOG_PAGE_SIZE },
    // The backend can drop this cache early via POST /api/revalidate.
    next: { revalidate: 60, tags: [PRODUCTS_CACHE_TAG] },
  })
  return toPaginated(dto, toProduct)
}
