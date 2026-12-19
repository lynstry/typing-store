import GradientText from "@/components/ui/gradient-text"

const HERO_COLORS = ["var(--color-brand-1)", "var(--color-brand-2)", "var(--color-brand-3)"]

export function CatalogHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-12 flex flex-col items-center gap-2 text-center">
      <GradientText className="py-2 text-6xl font-bold tracking-tight" colors={HERO_COLORS} animationSpeed={6}>
        <h1>{title}</h1>
      </GradientText>
      <p className="mt-4 text-xl text-muted-foreground">{subtitle}</p>
    </div>
  )
}
