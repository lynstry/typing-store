import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  page: number
  lastPage: number
  search?: string
}

function pageHref(page: number, search?: string) {
  const params = new URLSearchParams()
  if (search) params.set("search", search)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return query ? `/?${query}` : "/"
}

export function Pagination({ page, lastPage, search }: PaginationProps) {
  if (lastPage <= 1) return null

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-4">
      {page > 1 ? (
        <Link href={pageHref(page - 1, search)} className="icon-button p-2" aria-label="Previous page">
          <ChevronLeft className="size-5" />
        </Link>
      ) : (
        <span className="p-2 opacity-30" aria-hidden><ChevronLeft className="size-5" /></span>
      )}
      <span className="text-muted-foreground">
        Page {page} of {lastPage}
      </span>
      {page < lastPage ? (
        <Link href={pageHref(page + 1, search)} className="icon-button p-2" aria-label="Next page">
          <ChevronRight className="size-5" />
        </Link>
      ) : (
        <span className="p-2 opacity-30" aria-hidden><ChevronRight className="size-5" /></span>
      )}
    </nav>
  )
}
