// Wire format of the Laravel API (API Resources, snake_case). Keep in sync with docs/api-contract.md.

export interface MoneyDto {
  amount: number
  currency: string
}

export interface CategoryDto {
  id: number
  slug: string
  name: string
}

export interface ProductDto {
  id: number
  slug: string
  name: string
  price: MoneyDto
  image_url: string | null
  category: CategoryDto | null
  in_stock: boolean
}

export interface PaginationMetaDto {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedDto<T> {
  data: T[]
  meta: PaginationMetaDto
}

export interface CartLineDto {
  id: number
  product: Pick<ProductDto, "id" | "slug" | "name" | "image_url">
  unit_price: MoneyDto
  quantity: number
  line_total: MoneyDto
}

export interface CartDto {
  token: string
  items: CartLineDto[]
  items_count: number
  total: MoneyDto
}

export interface OrderDto {
  id: number
  number: string
  status: string
  total: MoneyDto
}

export interface CheckoutRequestDto {
  customer: { first_name: string; last_name: string; email: string }
  shipping_address: { line1: string; city: string; postcode: string; country: string }
  payment_method: string
}

export interface ResourceDto<T> {
  data: T
}
