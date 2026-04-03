interface ShowcaseItem {
  title: string
  description: string
  image: React.ReactNode
}

interface FeatureShowcaseProps {
  items: ShowcaseItem[]
}

export function FeatureShowcase({ items }: FeatureShowcaseProps) {
  return (
    <section className="py-16 px-4 sm:py-24">
      <div className="max-w-5xl mx-auto flex flex-col gap-20">
        {items.map((item, index) => {
          const isEven = index % 2 === 0
          return (
            <div
              key={item.title}
              className={`grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center ${
                isEven ? "" : "lg:[&>*:first-child]:order-last"
              }`}
            >
              <div className="flex flex-col gap-4">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{item.title}</h2>
                <p className="text-muted-foreground text-base leading-relaxed">{item.description}</p>
              </div>
              <div className="flex items-center justify-center rounded-xl border border-border bg-muted overflow-hidden">
                {item.image}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
