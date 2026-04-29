"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Share2, Copy, Mail, LinkIcon } from "lucide-react"

interface ShareDialogProps {
  result: any
  content: string
  isOpen: boolean
  onClose: () => void
}

export function ShareDialog({ result, content, isOpen, onClose }: ShareDialogProps) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const shareText = `I analyzed an email and found it to be ${result.isSpam ? "SPAM" : "LEGITIMATE"} with ${(result.confidence * 100).toFixed(0)}% confidence using MailGuard.`
  const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/`

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md border border-border">
        <div className="p-6">
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Share Analysis Result
          </h2>

          <div className="space-y-4 mb-6">
            {/* Copy Result Summary */}
            <div>
              <p className="text-sm font-medium text-foreground mb-2">Result Summary</p>
              <div className="p-3 rounded-lg bg-secondary/50 border border-border">
                <p className="text-sm text-foreground">{shareText}</p>
              </div>
              <Button
                onClick={() => handleCopy(shareText)}
                variant="outline"
                size="sm"
                className="w-full mt-2 bg-transparent"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Copied!" : "Copy Summary"}
              </Button>
            </div>

            {/* Share via Email */}
            <div>
              <p className="text-sm font-medium text-foreground mb-2">Share via Email</p>
              <Button
                onClick={() => {
                  const subject = "Check this email analysis result"
                  const body = `${shareText}\n\nAnalysis Details:\n- Confidence: ${(result.confidence * 100).toFixed(0)}%\n- Risk Factors: ${result.riskFactors?.join(", ") || "None"}`
                  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
                }}
                variant="outline"
                className="w-full bg-transparent justify-start"
              >
                <Mail className="w-4 h-4 mr-2" />
                Send Email
              </Button>
            </div>

            {/* Copy Link */}
            <div>
              <p className="text-sm font-medium text-foreground mb-2">Share Link</p>
              <Button
                onClick={() => handleCopy(shareUrl)}
                variant="outline"
                className="w-full bg-transparent justify-start"
              >
                <LinkIcon className="w-4 h-4 mr-2" />
                {copied ? "Link Copied!" : "Copy App Link"}
              </Button>
            </div>
          </div>

          <Button onClick={onClose} variant="outline" className="w-full bg-transparent">
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
