"use client"

import { Navigation } from "@/components/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAnalysisHistory } from "@/hooks/use-analysis-history"
import { Trash2, Eye, Loader2, Search, Download } from "lucide-react"
import { useState, useMemo } from "react"
import { ResultsDisplay } from "@/components/results-display"

export default function HistoryPage() {
  const { history, clearHistory, deleteEntry, loading } = useAnalysisHistory()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<"all" | "spam" | "legitimate">("all")
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "confidence">("newest")

  const filteredHistory = useMemo(() => {
    let filtered = history

    // Filter by type
    if (filterType === "spam") {
      filtered = filtered.filter((h) => h.result.isSpam)
    } else if (filterType === "legitimate") {
      filtered = filtered.filter((h) => !h.result.isSpam)
    }

    // Search by content
    if (searchQuery) {
      filtered = filtered.filter((h) => h.content.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Sort
    if (sortBy === "oldest") {
      filtered = [...filtered].reverse()
    } else if (sortBy === "confidence") {
      filtered = [...filtered].sort((a, b) => b.result.confidence - a.result.confidence)
    }

    return filtered
  }, [history, searchQuery, filterType, sortBy])

  const selectedEntry = history.find((e) => e.id === selectedId)

  const exportFiltered = () => {
    const json = JSON.stringify(filteredHistory, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analysis-export-${Date.now()}.json`
    a.click()
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">Analysis History</h1>
            <p className="text-muted-foreground">View and manage your previous email analyses</p>
          </div>

          {loading ? (
            <Card className="p-12 text-center border border-border">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary mb-4" />
              <p className="text-muted-foreground">Loading your analysis history...</p>
            </Card>
          ) : history.length === 0 ? (
            <Card className="p-12 text-center border border-border">
              <p className="text-muted-foreground mb-4">No analysis history yet</p>
              <Button href="/" className="bg-primary text-primary-foreground">
                Start Analyzing
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* History List */}
              <div className="lg:col-span-1">
                <div className="mb-4 space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search emails..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="flex gap-2">
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value as any)}
                      className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="all">All Types</option>
                      <option value="spam">Spam Only</option>
                      <option value="legitimate">Legitimate Only</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="confidence">Highest Confidence</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    {filteredHistory.length > 0 && (
                      <Button
                        onClick={exportFiltered}
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-transparent"
                        title="Export filtered results"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Export
                      </Button>
                    )}
                    {history.length > 0 && (
                      <Button
                        onClick={clearHistory}
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                      >
                        Clear All
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-foreground">Results ({filteredHistory.length})</h2>
                </div>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {filteredHistory.map((entry) => (
                    <Card
                      key={entry.id}
                      className={`p-4 cursor-pointer transition-all border ${
                        selectedId === entry.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedId(entry.id)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {entry.result.isSpam ? "Fake" : "Legitimate"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {entry.timestamp.toLocaleDateString()} {entry.timestamp.toLocaleTimeString()}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {entry.content.substring(0, 50)}...
                          </p>
                        </div>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteEntry(entry.id)
                            if (selectedId === entry.id) setSelectedId(null)
                          }}
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Details View */}
              <div className="lg:col-span-2">
                {selectedEntry ? (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground mb-4">Analysis Details</h2>
                    <Card className="p-6 border border-border mb-4">
                      <h3 className="font-semibold text-foreground mb-2">Email Content</h3>
                      <div className="p-4 rounded-lg bg-secondary/50 text-sm text-foreground max-h-48 overflow-y-auto font-mono">
                        {selectedEntry.content}
                      </div>
                    </Card>
                    <ResultsDisplay result={selectedEntry.result} />
                  </div>
                ) : (
                  <Card className="p-12 text-center border border-border">
                    <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Select an analysis to view details</p>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
