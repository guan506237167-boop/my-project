import { Hero } from "@/components/hero"
import { Features } from "@/components/features"
import { Showcase } from "@/components/showcase"
import { Reviews } from "@/components/reviews"
import { FAQ } from "@/components/faq"
import { ImageEditor } from "@/components/image-editor"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <ImageEditor />
      <Features />
      <Showcase />
      <Reviews />
      <FAQ />
    </main>
  )
}
