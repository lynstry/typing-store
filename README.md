# Typing Store — storefront

Next.js 16 (App Router) storefront for a budget keyboard/gear shop. It talks to a REST backend
(Laravel, planned) described in [docs/api-contract.md](docs/api-contract.md).
Without a backend the app still runs: the catalog shows "temporarily unavailable" and the cart is empty.

## Run

```bash
cp .env.example .env.local   # set API_URL to the Laravel origin
npm install
npm run dev                  # http://localhost:3000
npm test                     # Vitest
npm run lint
```

Requires Node.js 20.9+.

## How it fits together

```
Browser ──► Next.js server ──REST (JSON)──► Laravel /api/v1
            ├─ Server Components: catalog, current cart (for SSR)
            └─ Server Actions: cart changes, checkout
```

- The browser never calls the backend directly; `API_URL` is server-only.
- The cart lives on the backend. Its token is kept in an httpOnly `cart_token` cookie and sent as
  `X-Cart-Token`, so the cart renders on the server (no empty-cart flash) and JS can't read the token.
- Checkout sends no items or prices: the backend builds the order from the cart. An `Idempotency-Key`
  per checkout page view prevents duplicate orders.

## Layout

| Path | What |
|---|---|
| `app/` | Routes. `api/revalidate` lets the backend drop the catalog cache. |
| `components/{cart,catalog,checkout,layout,ui}` | UI by feature |
| `lib/api/` | REST client (`http.ts`), wire types (`dto.ts`), mappers, one module per resource |
| `lib/actions/` | Server Actions (validate input, call the API, manage the cart cookie) |
| `types/` | Domain models used by the UI |
| `styles/` | Global CSS, design tokens, reusable component classes, background |
| `tests/` | Vitest: API client, actions, route handler, components |
