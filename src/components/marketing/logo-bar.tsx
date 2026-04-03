import Image from "next/image"

interface Logo {
  name: string
  src: string
  width?: number
  height?: number
}

interface LogoBarProps {
  title?: string
  logos: Logo[]
}

export function LogoBar({ title = "Trusted by teams at", logos }: LogoBarProps) {
  if (!logos.length) return null

  return (
    <section className="py-10 px-4 border-y border-border">
      <div className="max-w-5xl mx-auto">
        {title && (
          <p className="text-center text-sm text-muted-foreground mb-8">{title}</p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-8">
          {logos.map((logo) => (
            <div
              key={logo.name}
              className="grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-200"
            >
              <Image
                src={logo.src}
                alt={logo.name}
                width={logo.width ?? 120}
                height={logo.height ?? 40}
                className="object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
