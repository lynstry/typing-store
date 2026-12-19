"use client"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">Please try again in a moment.</p>
      <button onClick={reset} className="btn-primary rounded-full px-8 py-4">
        Try again
      </button>
    </main>
  )
}
