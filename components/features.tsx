import { Card } from "@/components/ui/card"
import { Shield, Zap, Brain, BarChart3 } from "lucide-react"

export function Features() {
  const features = [
    {
      icon: Brain,
      title: "Advanced NLP",
      description: "Uses state-of-the-art natural language processing to analyze email patterns and content",
    },
    {
      icon: Shield,
      title: "Security Focused",
      description: "Detects phishing attempts, spoofed addresses, and malicious content with high accuracy",
    },
    {
      icon: Zap,
      title: "Instant Analysis",
      description: "Get real-time results in seconds with our optimized detection algorithms",
    },
    {
      icon: BarChart3,
      title: "Detailed Reports",
      description: "Comprehensive breakdown of risk factors and confidence scores for each analysis",
    },
  ]

  return (
    <section id="features" className="mt-20">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-foreground mb-3">Why MailGuard?</h2>
        <p className="text-lg text-muted-foreground">Powerful features to keep your inbox safe</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <Card
              key={index}
              className="p-6 border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:from-primary/30 group-hover:to-accent/30 transition-colors">
                <Icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
