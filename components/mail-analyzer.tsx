"use client"

import { useState, useCallback, useMemo, memo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2, Download } from "lucide-react"
import { ResultsDisplay } from "./results-display"
import { SampleEmails } from "./sample-emails"
import { useAuth } from "@/hooks/use-auth"
import { EmailTemplates } from "./email-templates"
import { ChevronDown } from "lucide-react"
import { debounce, throttle } from "@/lib/performance"
import { errorLogger, withTimeout } from "@/lib/error-handler"
import { EMAIL_ANALYSIS } from "@/lib/constants"

interface AnalysisResult {
  isSpam: boolean
  confidence: number
  riskFactors: string[]
  analysis: string
  headers?: {
    spf?: string
    dkim?: string
    dmarc?: string
  }
  phishingIndicators?: string[]
  confidenceBreakdown?: {
    [key: string]: number
  }
}

// Memoized sub-components
const AnalyzerCard = memo(({ mode, emailContent, batchEmails, loading, error, onEmailChange, onBatchChange, onAnalyze, onExport, hasResults }: any) => (
  <Card className="p-8 border-2 border-border hover:border-primary/50 transition-colors duration-300">
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">
          {mode === "single" ? "Email Content" : "Batch Emails"}
        </label>
        <textarea
          value={mode === "single" ? emailContent : batchEmails}
          onChange={onEmailChange}
          placeholder={
            mode === "single"
              ? "Paste the email content here... Include subject, sender, and body text for best results."
              : "Paste multiple emails here. Separate each email with a line containing only ---"
          }
          className="w-full h-48 p-4 rounded-lg border border-input bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 resize-none transition-all duration-200"
          maxLength={EMAIL_ANALYSIS.MAX_LENGTH}
        />
        <p className="text-xs text-muted-foreground mt-2">
          {mode === "single"
            ? "Tip: Include email headers, sender information, and full content for accurate detection"
            : "Tip: Separate multiple emails with a line containing only ---"}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive animate-shake">
          {error}
        </div>
      )}

      <div className="flex gap-4">
        <Button
          onClick={onAnalyze}
          disabled={loading}
          className="flex-1 h-12 text-base font-semibold bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            `Analyze ${mode === "single" ? "Email" : "Batch"}`
          )}
        </Button>
        {hasResults && (
          <Button
            onClick={onExport}
            variant="outline"
            className="px-6 bg-transparent"
            title="Export results as JSON"
          >
            <Download className="w-5 h-5" />
          </Button>
        )}
      </div>
    </div>
  </Card>
));

AnalyzerCard.displayName = "AnalyzerCard";

export function MailAnalyzer() {
  const [emailContent, setEmailContent] = useState("")
  const [batchEmails, setBatchEmails] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [batchResults, setBatchResults] = useState<AnalysisResult[]>([])
  const [error, setError] = useState("")
  const [mode, setMode] = useState<"single" | "batch">("single")
  const [showTemplates, setShowTemplates] = useState(false)
  const { token, isAuthenticated } = useAuth()

  // Function to save analysis to MongoDB (authenticated users only)
  const saveAnalysisToDb = useCallback(async (analysisData: any) => {
    if (!isAuthenticated || !token) {
      console.log('[v0] Not authenticated - skipping analysis save')
      return
    }

    try {
      console.log('[v0] Saving analysis to database...')
      const response = await fetch('/api/analysis/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(analysisData),
      })

      if (!response.ok) {
        console.error('[v0] Failed to save analysis:', response.statusText)
        return
      }

      const data = await response.json()
      console.log('[v0] Analysis saved with ID:', data.analysisId)
    } catch (err) {
      console.error('[v0] Error saving analysis:', err)
    }
  }, [isAuthenticated, token])

  // Memoized handlers
  const handleAnalyze = useCallback(async () => {
    if (!emailContent.trim()) {
      setError("Please enter email content to analyze")
      return
    }

    if (emailContent.length < EMAIL_ANALYSIS.MIN_LENGTH) {
      setError(`Email content must be at least ${EMAIL_ANALYSIS.MIN_LENGTH} characters`)
      return
    }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      console.log('[v0] Starting email analysis...')
      const response = await withTimeout(
        fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email_content: emailContent }),
        }),
        EMAIL_ANALYSIS.TIMEOUT
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || "Failed to analyze email")
      }

      const data = await response.json()
      console.log('[v0] Analysis complete:', data)
      setResult(data)
      
      // Save to database if authenticated
      if (isAuthenticated && token) {
        await saveAnalysisToDb({
          emailContent,
          classification: data.classification,
          confidence: data.confidence,
          riskScore: data.riskScore,
          riskFactors: data.riskFactors,
          analysis: data.analysis,
          links: data.links,
          phishingRiskScore: data.phishingRiskScore,
          suspiciousLinkCount: data.suspiciousLinkCount,
          criticalLinkCount: data.criticalLinkCount,
          contentAnalysis: data.contentAnalysis,
        })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred during analysis"
      console.error('[v0] Analysis error:', message, err)
      setError(message)
      errorLogger.log(err, "error", { action: "email_analysis" })
    } finally {
      setLoading(false)
    }
  }, [emailContent, isAuthenticated, token, saveAnalysisToDb])

  const handleBatchAnalyze = useCallback(async () => {
    const emails = batchEmails
      .split("\n---\n")
      .map((e) => e.trim())
      .filter((e) => e.length > EMAIL_ANALYSIS.MIN_LENGTH)

    if (emails.length === 0) {
      setError("Please enter at least one email (separate with ---)")
      return
    }

    if (emails.length > EMAIL_ANALYSIS.BATCH_SIZE) {
      setError(`Maximum ${EMAIL_ANALYSIS.BATCH_SIZE} emails per batch`)
      return
    }

    setLoading(true)
    setError("")
    setBatchResults([])

    try {
      console.log('[v0] Starting batch analysis for', emails.length, 'emails')
      const results = await Promise.all(
        emails.map((email) =>
          withTimeout(
            fetch("/api/analyze", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ email_content: email }),
            }).then(async (r) => {
              if (!r.ok) {
                const errorData = await r.json().catch(() => ({}))
                throw new Error(errorData.error || "Failed to analyze email")
              }
              return r.json()
            }),
            EMAIL_ANALYSIS.TIMEOUT
          ),
        ),
      )

      console.log('[v0] Batch analysis complete:', results.length, 'results')
      setBatchResults(results)
      
      // Save each analysis to database if authenticated
      if (isAuthenticated && token) {
        for (let i = 0; i < results.length; i++) {
          const result = results[i]
          await saveAnalysisToDb({
            emailContent: emails[i],
            classification: result.classification,
            confidence: result.confidence,
            riskScore: result.riskScore,
            riskFactors: result.riskFactors,
            analysis: result.analysis,
            links: result.links,
            phishingRiskScore: result.phishingRiskScore,
            suspiciousLinkCount: result.suspiciousLinkCount,
            criticalLinkCount: result.criticalLinkCount,
            contentAnalysis: result.contentAnalysis,
          })
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An error occurred during batch analysis"
      console.error('[v0] Batch analysis error:', message, err)
      setError(message)
      errorLogger.log(err, "error", { action: "batch_analysis", count: emails.length })
    } finally {
      setLoading(false)
    }
  }, [batchEmails, isAuthenticated, token, saveAnalysisToDb])

  const handleExportResults = useCallback(() => {
    const data = mode === "single" ? result : batchResults
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analysis-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [mode, result, batchResults])

  // Debounced email input handlers
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEmailContent(e.target.value)
  }, [])

  const handleBatchChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBatchEmails(e.target.value)
  }, [])

  // Memoized results
  const hasResults = useMemo(() => mode === "single" ? !!result : batchResults.length > 0, [mode, result, batchResults])

  return (
    <section id="analyzer" className="mb-16 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-foreground mb-3">Analyze Your Email</h2>
          <p className="text-lg text-muted-foreground">
            Paste your email content below to detect if it's fake or legitimate using advanced NLP analysis
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-4 mb-6 justify-center">
          <Button
            onClick={() => setMode("single")}
            variant={mode === "single" ? "default" : "outline"}
            className="px-6 transition-all duration-200"
          >
            Single Email
          </Button>
          <Button 
            onClick={() => setMode("batch")} 
            variant={mode === "batch" ? "default" : "outline"} 
            className="px-6 transition-all duration-200"
          >
            Batch Analysis
          </Button>
        </div>

        <AnalyzerCard
          mode={mode}
          emailContent={emailContent}
          batchEmails={batchEmails}
          loading={loading}
          error={error}
          onEmailChange={handleEmailChange}
          onBatchChange={handleBatchChange}
          onAnalyze={mode === "single" ? handleAnalyze : handleBatchAnalyze}
          onExport={handleExportResults}
          hasResults={hasResults}
        />

        <div className="mt-8 animate-slide-up">
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-semibold mb-4"
          >
            <span>Email Templates & Examples</span>
            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${showTemplates ? "rotate-180" : ""}`} />
          </button>
          {showTemplates && (
            <Card className="p-6 border border-border bg-secondary/30 animate-slide-down">
              <EmailTemplates />
            </Card>
          )}
        </div>

        {mode === "single" && !result && <SampleEmails onSelect={setEmailContent} />}

        {result && mode === "single" && <ResultsDisplay result={result} content={emailContent} />}
        {batchResults.length > 0 && mode === "batch" && (
          <div className="mt-8 space-y-4 animate-fade-in">
            <h3 className="text-2xl font-bold text-foreground">Batch Results</h3>
            {batchResults.map((res, idx) => (
              <ResultsDisplay key={idx} result={res} index={idx + 1} content={batchEmails.split("\n---\n")[idx]} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
