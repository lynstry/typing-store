// Domain models used by the UI. They are decoupled from the wire format (see lib/api/dto.ts),
// so backend field renames only touch the mappers.

export interface Money {
  /** Integer amount in minor units (kopecks for UAH) to avoid float rounding. */
  amount: number
  currency: string
}

export interface Category {
  id: number
  slug: string
  name: string
}

export interface Product {
  id: number
  slug: string
  name: string
  price: Money
  imageUrl: string | null
  category: Category | null
  inStock: boolean
}

export interface Paginated<T> {
  items: T[]
  page: number
  lastPage: number
  perPage: number
  total: number
}

export interface CartLine {
  id: number
  product: Pick<Product, "id" | "slug" | "name" | "imageUrl">
  unitPrice: Money
  quantity: number
  lineTotal: Money
}

export interface Cart {
  lines: CartLine[]
  itemsCount: number
  total: Money
}

export interface Order {
  id: number
  number: string
  status: string
  total: Money
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }
