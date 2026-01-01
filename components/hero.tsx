import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/20 pt-20 pb-16">
      {/* Banana decorations */}
      <div className="absolute top-10 right-10 text-6xl opacity-20 rotate-12">🍌</div>
      <div className="absolute top-40 left-10 text-4xl opacity-10 -rotate-12">🍌</div>
      <div className="absolute bottom-20 right-1/4 text-5xl opacity-15 rotate-45">🍌</div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
            <span className="text-2xl">🍌</span>
            <span>The AI model that outperforms competitors</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance">Nano Banana</h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Transform any image with simple text prompts. Advanced AI delivers consistent character editing and scene
            preservation. Experience the future of AI image editing.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="text-lg px-8" asChild>
              <Link href="#editor">
                Start Editing
                <span className="ml-2 text-xl">🍌</span>
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent" asChild>
              <Link href="#showcase">
                View Examples
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
