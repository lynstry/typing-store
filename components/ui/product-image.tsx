import Image from "next/image"
import { ImageOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProductImageProps {
  src: string | null
  alt: string
  sizes: string
  className?: string
  /** Skip lazy loading for above-the-fold images (the LCP candidate). */
  eager?: boolean
}

/** Fills its (relatively positioned) parent; renders a neutral placeholder when the product has no image. */
export function ProductImage({ src, alt, sizes, className, eager = false }: ProductImageProps) {
  if (!src) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-muted/40 text-muted-foreground">
        <ImageOff className="size-1/4 max-w-10" aria-hidden />
      </div>
    )
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={cn("object-cover", className)}
    />
  )
}
