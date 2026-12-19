"use client"

import { useActionState, useRef } from "react"
import { Loader2 } from "lucide-react"
import { placeOrder } from "@/lib/actions/checkout"
import { initialCheckoutState, type CheckoutFormState } from "@/lib/checkout-form"
import { FormField } from "@/components/checkout/form-field"

export function CheckoutForm({ idempotencyKey }: { idempotencyKey: string }) {
  const submittingRef = useRef(false)

  // React queues form actions rather than dropping them, so a double click or Enter would run
  // placeOrder twice. The ref is checked synchronously; it is released only when the attempt
  // returns an error (on success placeOrder redirects away). The idempotency key is the
  // server-side safety net for the same problem.
  const [state, formAction, isPending] = useActionState(
    async (previous: CheckoutFormState, formData: FormData) => {
      if (submittingRef.current) return previous
      submittingRef.current = true
      const next: CheckoutFormState | undefined = await placeOrder(previous, formData)
      // A redirecting action can settle without a state; keep the lock then, navigation is underway.
      if (!next) return previous
      submittingRef.current = false
      return next
    },
    initialCheckoutState
  )
  const { values, fieldErrors } = state

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

      {state.message && (
        <p role="alert" className="rounded-xl bg-destructive/15 p-4 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <FormField name="firstName" label="First Name" autoComplete="given-name" placeholder="John" defaultValue={values.firstName} error={fieldErrors.firstName} required />
        <FormField name="lastName" label="Last Name" autoComplete="family-name" placeholder="Doe" defaultValue={values.lastName} error={fieldErrors.lastName} required />
      </div>
      <FormField name="email" type="email" label="Email Address" autoComplete="email" placeholder="john@example.com" defaultValue={values.email} error={fieldErrors.email} required />
      <FormField name="address" label="Shipping Address" autoComplete="street-address" placeholder="123 Keyboard St." defaultValue={values.address} error={fieldErrors.address} required />
      <div className="grid grid-cols-2 gap-4">
        <FormField name="city" label="City" autoComplete="address-level2" defaultValue={values.city} error={fieldErrors.city} required />
        <FormField name="postcode" label="Postcode" autoComplete="postal-code" defaultValue={values.postcode} error={fieldErrors.postcode} required />
      </div>

      <button type="submit" disabled={isPending} className="btn-primary w-full py-4">
        {isPending ? <Loader2 className="size-5 animate-spin" aria-label="Placing order" /> : "Complete Purchase"}
      </button>
    </form>
  )
}
