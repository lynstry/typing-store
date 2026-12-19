"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createOrder } from "@/lib/api/checkout"
import { isApiError } from "@/lib/api/errors"
import { clearCartToken, readCartToken } from "@/lib/cart-token"
import { DEFAULT_COUNTRY } from "@/lib/config"
import {
  API_FIELD_TO_FORM_FIELD,
  readCheckoutValues,
  validateCheckout,
  type CheckoutFieldErrors,
  type CheckoutFormState,
} from "@/lib/checkout-form"

const IDEMPOTENCY_KEY = /^[0-9a-f-]{36}$/i

function failureMessage(error: unknown): string {
  if (isApiError(error) && error.status === 409) {
    return "Your order is still being processed. Wait a few seconds and press Complete Purchase again."
  }
  // Only a 4xx is a definite rejection. After a timeout, 5xx or unreadable response the order may exist,
  // and retrying with the same idempotency key is how the customer finds out.
  if (isApiError(error) && !error.isUnavailable) return "Something went wrong with your order. Please try again."
  return "We couldn't confirm your order. Press Complete Purchase again: it won't create a duplicate."
}

export async function placeOrder(_previous: CheckoutFormState, formData: FormData): Promise<CheckoutFormState> {
  const values = readCheckoutValues(formData)
  const fail = (message: string | null, fieldErrors: CheckoutFieldErrors = {}): CheckoutFormState => ({
    message,
    fieldErrors,
    values,
  })

  const fieldErrors = validateCheckout(values)
  if (Object.keys(fieldErrors).length > 0) return fail("Please fix the highlighted fields.", fieldErrors)

  const idempotencyKey = formData.get("idempotencyKey")
  if (typeof idempotencyKey !== "string" || !IDEMPOTENCY_KEY.test(idempotencyKey)) {
    return fail("Your session is out of date. Please reload the page.")
  }

  const cartToken = await readCartToken()
  if (!cartToken) return fail("Your cart is empty.")

  let orderNumber: string
  try {
    const order = await createOrder(
      cartToken,
      {
        customer: { first_name: values.firstName, last_name: values.lastName, email: values.email },
        shipping_address: { line1: values.address, city: values.city, postcode: values.postcode, country: DEFAULT_COUNTRY },
        payment_method: "bank_transfer",
      },
      idempotencyKey
    )
    orderNumber = order.number
  } catch (error) {
    if (isApiError(error) && error.status === 422) {
      const mapped: CheckoutFieldErrors = {}
      const unmapped: string[] = []
      for (const [key, messages] of Object.entries(error.fieldErrors)) {
        const field = API_FIELD_TO_FORM_FIELD[key]
        if (field) mapped[field] = messages[0]
        else unmapped.push(messages[0])
      }
      return fail(unmapped[0] ?? error.message, mapped)
    }
    console.error("Checkout failed:", error)
    return fail(failureMessage(error))
  }

  await clearCartToken()
  revalidatePath("/", "layout")
  // redirect() throws, so it must stay outside the try/catch above.
  redirect(`/thank-you?order=${encodeURIComponent(orderNumber)}`)
}
