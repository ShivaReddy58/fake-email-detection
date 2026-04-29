"use client"

import { Navigation } from "@/components/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Mail, User, Calendar, BarChart3 } from "lucide-react"
import { useAnalysisHistory } from "@/hooks/use-analysis-history"

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const { history } = useAnalysisHistory()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!mounted || !user) return null

  const totalAnalyses = history.length
  const spamDetected = history.filter((h) => h.result.isSpam).length
  const legitimateDetected = history.filter((h) => !h.result.isSpam).length
  const averageConfidence =
    history.length > 0
      ? ((history.reduce((sum, h) => sum + h.result.confidence, 0) / history.length) * 100).toFixed(1)
      : 0

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">User Profile</h1>
            <p className="text-muted-foreground">Manage your account and view statistics</p>
          </div>

          {/* Profile Card */}
          <Card className="p-8 border border-border mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <User className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">{user.fullName}</h2>
                  <p className="text-muted-foreground flex items-center gap-2 mt-1">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </p>
                </div>
              </div>
              <Button onClick={() => router.push("/settings")} className="bg-primary text-primary-foreground">
                Edit Settings
              </Button>
            </div>

            <div className="border-t border-border pt-6">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Member since {new Date(user.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </Card>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Analyses</p>
                  <p className="text-3xl font-bold text-foreground">{totalAnalyses}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-primary opacity-50" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Spam Detected</p>
                  <p className="text-3xl font-bold text-destructive">{spamDetected}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-destructive/20 flex items-center justify-center">
                  <span className="text-destructive font-bold">!</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Legitimate</p>
                  <p className="text-3xl font-bold text-green-600">{legitimateDetected}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-green-600/20 flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Avg Confidence</p>
                  <p className="text-3xl font-bold text-primary">{averageConfidence}%</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-primary font-bold">%</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-8 border border-border">
            <h3 className="text-xl font-bold text-foreground mb-4">Recent Analyses</h3>
            {history.length === 0 ? (
              <p className="text-muted-foreground">No analyses yet. Start by analyzing an email!</p>
            ) : (
              <div className="space-y-3">
                {history.slice(0, 5).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {entry.result.isSpam ? "Spam Detected" : "Legitimate Email"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {entry.timestamp.toLocaleDateString()} {entry.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {(entry.result.confidence * 100).toFixed(0)}% confidence
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </main>
  )
}
