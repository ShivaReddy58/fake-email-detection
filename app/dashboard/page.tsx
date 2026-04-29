"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { useAnalysisHistory } from "@/hooks/use-analysis-history"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { AlertCircle, CheckCircle2, TrendingUp, Activity } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { history, stats: historyStats, loading: historyLoading, error } = useAnalysisHistory()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      console.log('[v0] Redirecting to login - user not authenticated')
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  // Show loading spinner while checking auth
  if (authLoading || historyLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
        <Navigation />
        <div className="container mx-auto px-4 py-12 flex items-center justify-center">
          <Spinner />
        </div>
      </main>
    )
  }

  // Show error if authentication failed
  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-6 border border-destructive bg-destructive/5">
            <p className="text-destructive">{error}</p>
          </Card>
        </div>
      </main>
    )
  }

  // Don't render if not authenticated
  if (!isAuthenticated) {
    return null
  }

  const stats = {
    total: history.length,
    fake: history.filter((e) => e.result.isSpam).length,
    legitimate: history.filter((e) => !e.result.isSpam).length,
    avgConfidence:
      history.length > 0
        ? Math.round(history.reduce((sum, e) => sum + e.result.confidence, 0) / history.length)
        : 0,
  }

  const dailyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const dateStr = date.toLocaleDateString()
    const count = history.filter((e) => e.timestamp.toLocaleDateString() === dateStr).length
    return { date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), count }
  })

  // Confidence is stored as 0-100, not 0-1
  const confidenceDistribution = [
    {
      name: "High (80-100%)",
      value: history.filter((e) => e.result.confidence >= 80).length,
    },
    {
      name: "Medium (50-80%)",
      value: history.filter((e) => e.result.confidence >= 50 && e.result.confidence < 80).length,
    },
    {
      name: "Low (0-50%)",
      value: history.filter((e) => e.result.confidence < 50).length,
    },
  ]

  const COLORS = ["#10b981", "#f59e0b", "#ef4444"]

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Statistics Dashboard</h1>
            <p className="text-muted-foreground">Overview of your email analysis activity</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Analyzed</p>
                  <p className="text-3xl font-bold text-foreground">{stats.total}</p>
                </div>
                <Activity className="w-10 h-10 text-primary opacity-50" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Fake Emails</p>
                  <p className="text-3xl font-bold text-destructive">{stats.fake}</p>
                </div>
                <AlertCircle className="w-10 h-10 text-destructive opacity-50" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Legitimate</p>
                  <p className="text-3xl font-bold text-green-500">{stats.legitimate}</p>
                </div>
                <CheckCircle2 className="w-10 h-10 text-green-500 opacity-50" />
              </div>
            </Card>

            <Card className="p-6 border border-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Avg Confidence</p>
                  <p className="text-3xl font-bold text-primary">{stats.avgConfidence}%</p>
                </div>
                <TrendingUp className="w-10 h-10 text-primary opacity-50" />
              </div>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Activity */}
            <Card className="p-6 border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Daily Activity (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="date" stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    dot={{ fill: "var(--color-primary)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Confidence Distribution */}
            <Card className="p-6 border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Confidence Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={confidenceDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {COLORS.map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Fake vs Legitimate */}
          <Card className="p-6 border border-border mt-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Fake vs Legitimate Emails</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[{ name: "Emails", fake: stats.fake, legitimate: stats.legitimate }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Bar dataKey="fake" fill="#ef4444" name="Fake" />
                <Bar dataKey="legitimate" fill="#10b981" name="Legitimate" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </main>
  )
}
