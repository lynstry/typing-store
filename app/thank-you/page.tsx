import Link from "next/link"
import type { Metadata } from "next"
import { CheckCircle } from "lucide-react"

export const metadata: Metadata = { title: "Order received | Typing Store" }

export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <CheckCircle className="size-20" />
        </div>
        <h1 className="text-4xl font-bold tracking-tighter">ORDER RECEIVED</h1>
        {order && <p className="text-lg">Order number: <strong>{order}</strong></p>}
        <p className="text-lg text-muted-foreground">
          Thank you for your purchase. We&apos;ve received your order and are getting it ready for shipment.
        </p>
        <div className="pt-6">
          <Link href="/" className="btn-primary inline-flex rounded-full px-8 py-4">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
