// Shared by the checkout form (client) and the placeOrder action (server).

export const CHECKOUT_FIELDS = ["firstName", "lastName", "email", "address", "city", "postcode"] as const

export type CheckoutField = (typeof CHECKOUT_FIELDS)[number]
export type CheckoutValues = Record<CheckoutField, string>
export type CheckoutFieldErrors = Partial<Record<CheckoutField, string>>

export interface CheckoutFormState {
  message: string | null
  fieldErrors: CheckoutFieldErrors
  values: CheckoutValues
}

export const initialCheckoutState: CheckoutFormState = {
  message: null,
  fieldErrors: {},
  values: { firstName: "", lastName: "", email: "", address: "", city: "", postcode: "" },
}

/** Laravel validation keys (dot notation) mapped to form fields. */
export const API_FIELD_TO_FORM_FIELD: Record<string, CheckoutField> = {
  "customer.first_name": "firstName",
  "customer.last_name": "lastName",
  "customer.email": "email",
  "shipping_address.line1": "address",
  "shipping_address.city": "city",
  "shipping_address.postcode": "postcode",
}

const MAX_LENGTH = 255
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function readCheckoutValues(formData: FormData): CheckoutValues {
  const values = { ...initialCheckoutState.values }
  for (const field of CHECKOUT_FIELDS) {
    const value = formData.get(field)
    values[field] = typeof value === "string" ? value.trim() : ""
  }
  return values
}

/** Mirrors the backend rules so most mistakes are caught without a round trip; the backend stays authoritative. */
export function validateCheckout(values: CheckoutValues): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {}
  for (const field of CHECKOUT_FIELDS) {
    if (!values[field]) errors[field] = "Required"
    else if (values[field].length > MAX_LENGTH) errors[field] = `Must be at most ${MAX_LENGTH} characters`
  }
  if (!errors.email && !EMAIL.test(values.email)) errors.email = "Enter a valid email"
  return errors
}
