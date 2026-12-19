# Backend API contract (v1)

What the storefront expects from the Laravel backend. The frontend side lives in `lib/api/`
(wire types: `lib/api/dto.ts`); if the backend shape changes, update `dto.ts` and `mappers.ts` — UI code
only sees the domain types in `types/index.ts`.

## Conventions

- **Base URL:** `${API_URL}/api/v1` (`API_URL` is set on the Next server; see `.env.example`).
- **Callers:** only the Next.js server (Server Components, Server Actions). Browsers never call the API,
  so CORS and Sanctum SPA cookies are not needed.
- **Headers sent:** `Accept: application/json` on every request; `Content-Type: application/json` with a body.
- **Responses:** Laravel API Resources — single objects wrapped in `{ "data": … }`, lists use the
  standard paginator resource (`data` + `meta`; `links` is ignored).
- **Errors:** Laravel defaults — `{ "message": "…" }`, plus `"errors": { "field.path": ["…"] }` on 422.
  `404` on cart endpoints means "unknown or expired cart". `5xx` and timeouts (8 s) are shown as
  "store temporarily unavailable".
- **Money:** `{ "amount": 120000, "currency": "UAH" }` — integer **minor units** (kopecks). Never floats,
  never preformatted strings.
- **Images:** absolute URLs under `MEDIA_URL` (default `${API_URL}/storage/`, i.e. `php artisan storage:link`).
  Other hosts are rejected by the Next image optimizer.

## Catalog

### `GET /products`

| Query | Notes |
|---|---|
| `search` | optional, free text (name/description) |
| `page` | 1-based |
| `per_page` | frontend sends 20 |

```json
{
  "data": [
    {
      "id": 1,
      "slug": "keychron-k2",
      "name": "Keychron K2",
      "price": { "amount": 349900, "currency": "UAH" },
      "image_url": "https://api.example.com/storage/products/1.jpg",
      "category": { "id": 3, "slug": "keyboards", "name": "Keyboards" },
      "in_stock": true
    }
  ],
  "meta": { "current_page": 1, "last_page": 3, "per_page": 20, "total": 55 }
}
```

`image_url` and `category` may be `null`. Responses are cached by Next for 60 s under the tag `products`.

### Cache invalidation (backend → frontend)

After a product changes, the backend may call the storefront so customers don't wait for the 60 s TTL:

```
POST {STOREFRONT_URL}/api/revalidate
X-Revalidate-Secret: {REVALIDATE_SECRET}
Content-Type: application/json

{ "tags": ["products"] }
```

`401` on a wrong secret, `422` on unknown tags.

## Cart

The cart lives on the backend (DB or Redis). It is identified by an opaque **cart token** that the
frontend keeps in an httpOnly cookie and sends as `X-Cart-Token`. Every cart response returns the
current token.

**Cart resource:**

```json
{
  "data": {
    "token": "9b2f…",
    "items": [
      {
        "id": 10,
        "product": { "id": 1, "slug": "keychron-k2", "name": "Keychron K2", "image_url": "…" },
        "unit_price": { "amount": 349900, "currency": "UAH" },
        "quantity": 2,
        "line_total": { "amount": 699800, "currency": "UAH" }
      }
    ],
    "items_count": 2,
    "total": { "amount": 699800, "currency": "UAH" }
  }
}
```

Prices are always the backend's current prices; the frontend never sends or stores prices.

| Endpoint | Body | Success | Notes |
|---|---|---|---|
| `GET /cart` | — | `200` cart | `404` if the token is unknown/expired |
| `POST /cart/items` | `{ "product_id": 1, "quantity": 1 }` | `200`/`201` cart | Adds to an existing line. **Without a token, or with an unknown one, create a new cart and return its token.** `422` for invalid product / out of stock (`errors.quantity`) |
| `PATCH /cart/items/{id}` | `{ "quantity": 3 }` | `200` cart | quantity 1–99 |
| `DELETE /cart/items/{id}` | — | `200` cart | |
| `DELETE /cart` | — | `204` | |

**Backend must:**

- Scope every `/cart/items/{id}` lookup to the cart from `X-Cart-Token` (`$cart->items()->findOrFail($id)`,
  not `CartItem::find($id)`) — otherwise any visitor can edit anyone's cart (IDOR).
- Make add/update atomic: `UNIQUE(cart_id, product_id)` + upsert / `quantity = quantity + ?`.
- Eager-load products when building the resource (`$cart->load('items.product')`) to avoid N+1.
- Expire abandoned carts (TTL in Redis, or a scheduled cleanup).

## Checkout

### `POST /checkout`

Headers: `X-Cart-Token`, **`Idempotency-Key`** (UUID, one per checkout page view).

```json
{
  "customer": { "first_name": "Jane", "last_name": "Roe", "email": "jane@example.com" },
  "shipping_address": { "line1": "Main 1", "city": "Kyiv", "postcode": "01001", "country": "UA" },
  "payment_method": "bank_transfer"
}
```

`201`:

```json
{ "data": { "id": 7, "number": "TS-0007", "status": "pending", "total": { "amount": 699800, "currency": "UAH" } } }
```

`422` with Laravel validation errors. These keys are shown next to form fields:
`customer.first_name`, `customer.last_name`, `customer.email`, `shipping_address.line1`,
`shipping_address.city`, `shipping_address.postcode`. Any other key (e.g. `cart` for "empty cart"
or "Keychron K2 is out of stock") is shown as a general form message.

**Backend must:**

- Build the order **only** from the server-side cart (items, current prices, stock). The request has no items or prices by design.
- Honour `Idempotency-Key`: if an order was already created with this key, return that same order
  (`201`, same body) instead of creating another. Don't store failed (`422`) attempts, so the user can fix the form and retry with the same key.
  - Look the key up **before** the cart: after a successful order the cart is gone, but a retry whose first response
    was lost must still get the order, not "empty cart".
  - While the first request with this key is still running, answer `409` (claim the key with a `UNIQUE` insert first).
  - Bind the key to the `X-Cart-Token` it was first used with; the same key with another token is a `422`,
    otherwise a new cart could be answered with the old order.
- Do it in one transaction: lock the cart (`lockForUpdate()`), decrement stock with
  `UPDATE … SET stock = stock - ? WHERE id = ? AND stock >= ?`, create the order, delete the cart.

After `201` the frontend drops the cart cookie and shows `/thank-you?order={number}`. It never fetches
orders by id, so there is no order endpoint to protect yet; when one is added (order history),
scope it to the authenticated user.
