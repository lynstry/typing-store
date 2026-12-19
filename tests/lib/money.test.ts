// @vitest-environment node
import { describe, expect, it } from "vitest"
import { formatMoney } from "@/lib/money"

const plain = (text: string) => text.replace(/\u00a0/g, " ")

describe("formatMoney", () => {
  it.each([
    [120000, "1 200,00 ₴"],
    [123456789, "1 234 567,89 ₴"],
    [9950, "99,50 ₴"],
    [5, "0,05 ₴"],
    [0, "0,00 ₴"],
    [-1050, "-10,50 ₴"],
  ])("formats %i kopecks", (amount, expected) => {
    expect(plain(formatMoney({ amount, currency: "UAH" }))).toBe(expected)
  })

  it("falls back to the currency code for unknown currencies", () => {
    expect(plain(formatMoney({ amount: 1000, currency: "PLN" }))).toBe("10,00 PLN")
  })

  it("uses only no-break spaces, so server and browser output are byte-identical", () => {
    expect(formatMoney({ amount: 120000, currency: "UAH" })).toBe("1\u00a0200,00\u00a0₴")
  })
})
