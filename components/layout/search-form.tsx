"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"

export function SearchForm() {
  const router = useRouter()
  const currentSearch = useSearchParams().get("search") ?? ""

  const handleSearch = (formData: FormData) => {
    const query = formData.get("search")?.toString().trim()
    router.push(query ? `/?search=${encodeURIComponent(query)}` : "/")
  }

  return (
    <form action={handleSearch} role="search" className="group relative max-w-3xl flex-1">
      <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
      <input
        // Remount on navigation so the field reflects the current URL (back/forward, header link).
        key={currentSearch}
        type="search"
        name="search"
        defaultValue={currentSearch}
        placeholder="Search"
        aria-label="Search products"
        className="w-full rounded-full border border-border bg-card/50 py-2.5 pl-11 pr-4 text-sm transition-all focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/30"
      />
    </form>
  )
}
