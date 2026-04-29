"use client"

import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, TrendingUp, Copy, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { ShareDialog } from "./share-dialog"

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

interface ResultsDisplayProps {
  result: AnalysisResult
  index?: number
  content?: string
}

export function ResultsDisplay({ result, index, content = "" }: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  // Confidence is already 0-100, don't multiply by 100 again
  const confidencePercentage = Math.min(Math.max(Math.round(result.confidence), 0), 100)
  const isSpam = result.isSpam

  const copyToClipboard = () => {
    const text = `${isSpam ? "Fake" : "Legitimate"} Email - ${confidencePercentage}% confidence\n\n${result.analysis}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {index && <h4 className="text-lg font-semibold text-foreground">Email #{index}</h4>}

      {/* Main Result Card */}
      <Card
        className={`p-8 border-2 ${isSpam ? "border-destructive/50 bg-destructive/5" : "border-green-500/50 bg-green-500/5"}`}
      >
        <div className="flex items-start gap-4">
          {isSpam ? (
            <AlertCircle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-green-500 flex-shrink-0 mt-1" />
          )}
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-foreground mb-2">
              {isSpam ? "Likely Fake Email" : "Likely Legitimate Email"}
            </h3>
            <p className="text-muted-foreground mb-4">{result.analysis}</p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold text-foreground">
                Confidence:{" "}
                <span className={isSpam ? "text-destructive" : "text-green-500"}>{confidencePercentage}%</span>
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={copyToClipboard} variant="ghost" size="sm" title="Copy result">
              <Copy className="w-5 h-5" />
            </Button>
            <Button onClick={() => setShareOpen(true)} variant="ghost" size="sm" title="Share result">
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Confidence Meter */}
      <Card className="p-6 border border-border">
        <h4 className="text-sm font-semibold text-foreground mb-4">Detection Confidence</h4>
        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${isSpam ? "bg-gradient-to-r from-destructive to-destructive/70" : "bg-gradient-to-r from-green-500 to-green-600"}`}
            style={{ width: `${confidencePercentage}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">{confidencePercentage}% confidence in this classification</p>
      </Card>

      {result.confidenceBreakdown && Object.keys(result.confidenceBreakdown).length > 0 && (
        <Card className="p-6 border border-border">
          <h4 className="text-sm font-semibold text-foreground mb-4">Risk Analysis Breakdown</h4>
          <div className="space-y-3">
            {Object.entries(result.confidenceBreakdown).map(([key, value]) => {
              // Ensure value is clamped between 0 and 100
              const displayValue = Math.min(Math.max(value || 0, 0), 100)
              return (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-foreground capitalize">{key.replace(/_/g, " ")}</span>
                    <span className="text-sm font-semibold text-primary">{Math.round(displayValue)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${displayValue}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Risk Factors */}
      {result.riskFactors.length > 0 && (
        <Card className="p-6 border border-border">
          <h4 className="text-sm font-semibold text-foreground mb-4">Detected Risk Factors</h4>
          <div className="space-y-2">
            {result.riskFactors.map((factor, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <p className="text-sm text-foreground">{factor}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {result.phishingIndicators && result.phishingIndicators.length > 0 && (
        <Card className="p-6 border border-destructive/30 bg-destructive/5">
          <h4 className="text-sm font-semibold text-destructive mb-4">Phishing Indicators Detected</h4>
          <div className="space-y-2">
            {result.phishingIndicators.map((indicator, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-foreground">{indicator}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {result.headers && Object.keys(result.headers).length > 0 && (
        <Card className="p-6 border border-border">
          <h4 className="text-sm font-semibold text-foreground mb-4">Email Headers Analysis</h4>
          <div className="space-y-3 font-mono text-xs">
            {Object.entries(result.headers).map(([key, value]) => (
              <div key={key} className="p-3 rounded-lg bg-secondary/50">
                <span className="text-primary font-semibold">{key.toUpperCase()}:</span>
                <span className="text-foreground ml-2">{value || "Not found"}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <ShareDialog result={result} content={content} isOpen={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}
