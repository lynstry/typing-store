import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { CheckoutFormState } from "@/lib/checkout-form"

const { placeOrder } = vi.hoisted(() => ({
  placeOrder: vi.fn<(state: CheckoutFormState, data: FormData) => Promise<CheckoutFormState>>(),
}))
vi.mock("@/lib/actions/checkout", () => ({ placeOrder }))

import { CheckoutForm } from "@/components/checkout/checkout-form"

const KEY = "3f1c2b9a-8d4e-4f6a-9b7c-1a2b3c4d5e6f"

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => (resolve = res))
  return { promise, resolve }
}

async function fillForm() {
  const user = userEvent.setup()
  render(<CheckoutForm idempotencyKey={KEY} />)
  const values: Record<string, string> = {
    "First Name": "Jane",
    "Last Name": "Roe",
    "Email Address": "jane@example.com",
    "Shipping Address": "Main 1",
    City: "Kyiv",
    Postcode: "01001",
  }
  for (const [label, value] of Object.entries(values)) await user.type(screen.getByLabelText(label), value)
  return user
}

const submit = () => screen.getByRole("button", { name: /complete purchase/i })

describe("CheckoutForm", () => {
  beforeEach(() => placeOrder.mockReset())

  it("submits once on double click and Enter, with the idempotency key", async () => {
    const pending = deferred<CheckoutFormState>()
    placeOrder.mockReturnValue(pending.promise)
    const user = await fillForm()

    await user.dblClick(submit())
    await user.keyboard("{Enter}")
    // Simulates a redirecting action: it settles without returning a new state.
    pending.resolve(undefined as unknown as CheckoutFormState)
    await new Promise((r) => setTimeout(r, 50))

    expect(placeOrder).toHaveBeenCalledTimes(1)
    const formData = placeOrder.mock.calls[0][1]
    expect(formData.get("idempotencyKey")).toBe(KEY)
    expect(formData.get("email")).toBe("jane@example.com")
  })

  it("does not run a queued second submit that slipped past the disabled button", async () => {
    const pending = deferred<CheckoutFormState>()
    placeOrder.mockReturnValue(pending.promise)
    await fillForm()
    const form = submit().closest("form")!

    // Two submits in the same tick, before React re-renders and disables the button.
    act(() => {
      form.requestSubmit()
      form.requestSubmit()
    })
    await act(async () => {
      pending.resolve(undefined as unknown as CheckoutFormState)
      await new Promise((r) => setTimeout(r, 50))
    })

    expect(placeOrder).toHaveBeenCalledTimes(1)
  })

  it("shows field and form errors, keeps values and allows a retry", async () => {
    placeOrder.mockResolvedValueOnce({
      message: "Keyboard 1 is out of stock.",
      fieldErrors: { postcode: "Unknown postcode." },
      values: { firstName: "Jane", lastName: "Roe", email: "jane@example.com", address: "Main 1", city: "Kyiv", postcode: "00000" },
    })
    const user = await fillForm()

    await user.click(submit())

    expect(await screen.findByRole("alert")).toHaveTextContent("Keyboard 1 is out of stock.")
    expect(screen.getByLabelText("Postcode")).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByLabelText("Postcode")).toHaveAccessibleDescription("Unknown postcode.")
    expect(screen.getByLabelText("First Name")).toHaveValue("Jane")

    placeOrder.mockResolvedValueOnce({ message: null, fieldErrors: {}, values: { firstName: "", lastName: "", email: "", address: "", city: "", postcode: "" } })
    await waitFor(() => expect(submit()).toBeEnabled())
    await user.click(submit())
    await waitFor(() => expect(placeOrder).toHaveBeenCalledTimes(2))
  })
})
