import type { Cart, CartLine, Order, Paginated, Product } from "@/types"
import type { CartDto, CartLineDto, OrderDto, PaginatedDto, ProductDto } from "@/lib/api/dto"

export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    price: dto.price,
    imageUrl: dto.image_url,
    category: dto.category,
    inStock: dto.in_stock,
  }
}

export function toPaginated<TDto, T>(dto: PaginatedDto<TDto>, map: (item: TDto) => T): Paginated<T> {
  return {
    items: dto.data.map(map),
    page: dto.meta.current_page,
    lastPage: dto.meta.last_page,
    perPage: dto.meta.per_page,
    total: dto.meta.total,
  }
}

function toCartLine(dto: CartLineDto): CartLine {
  return {
    id: dto.id,
    product: { id: dto.product.id, slug: dto.product.slug, name: dto.product.name, imageUrl: dto.product.image_url },
    unitPrice: dto.unit_price,
    quantity: dto.quantity,
    lineTotal: dto.line_total,
  }
}

export function toCart(dto: CartDto): Cart {
  return { lines: dto.items.map(toCartLine), itemsCount: dto.items_count, total: dto.total }
}

export function toOrder(dto: OrderDto): Order {
  return { id: dto.id, number: dto.number, status: dto.status, total: dto.total }
}
