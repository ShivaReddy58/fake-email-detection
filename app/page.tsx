import { Navigation } from "@/components/navigation"
import { MailAnalyzer } from "@/components/mail-analyzer"
import { Features } from "@/components/features"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <MailAnalyzer />
        <Features />
      </div>
    </main>
  )
}
