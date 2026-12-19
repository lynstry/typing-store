import type { Money } from "@/types"
import { STORE_CURRENCY } from "@/lib/config"

/*
 * Formatted by hand instead of Intl: Node and browsers ship different ICU data (Node renders UAH
 * as "₴", Chrome as "грн"), and a server/client text mismatch breaks hydration.
 */
const CURRENCIES: Record<string, { symbol: string; fractionDigits: number }> = {
  UAH: { symbol: "₴", fractionDigits: 2 },
  USD: { symbol: "$", fractionDigits: 2 },
  EUR: { symbol: "€", fractionDigits: 2 },
}

const NBSP = "\u00a0"

export function formatMoney({ amount, currency }: Money): string {
  const { symbol, fractionDigits } = CURRENCIES[currency] ?? { symbol: currency, fractionDigits: 2 }
  const divisor = 10 ** fractionDigits
  const sign = amount < 0 ? "-" : ""
  const absolute = Math.abs(Math.round(amount))
  const units = Math.floor(absolute / divisor)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  const fraction = fractionDigits > 0 ? `,${String(absolute % divisor).padStart(fractionDigits, "0")}` : ""
  return `${sign}${units}${fraction}${NBSP}${symbol}`
}

export function zeroMoney(currency = STORE_CURRENCY): Money {
  return { amount: 0, currency }
}
