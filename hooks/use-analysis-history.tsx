'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/use-auth'

export interface AnalysisHistoryItem {
  _id: string
  emailContent: string
  subject?: string
  sender?: string
  classification: 'LEGITIMATE' | 'SUSPICIOUS' | 'PHISHING'
  confidence: number
  riskScore: number
  riskFactors: string[]
  analysis: string
  links: any[]
  phishingRiskScore: number
  suspiciousLinkCount: number
  criticalLinkCount: number
  contentAnalysis: {
    urgencyIndicators: string[]
    spoofingIndicators: string[]
    paymentRequestIndicators: string[]
    impersonationIndicators: string[]
  }
  createdAt: Date
  tags?: string[]
  result: {
    isSpam: boolean
    classification: string
    confidence: number
  }
  timestamp: Date
}

export interface AnalysisStats {
  totalAnalyses: number
  phishingDetected: number
  suspiciousDetected: number
  legitimateDetected: number
  averageRiskScore: number
}

export function useAnalysisHistory() {
  const { token, isAuthenticated } = useAuth()
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([])
  const [stats, setStats] = useState<AnalysisStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !token) {
      console.log('[v0] Not authenticated, clearing history')
      setHistory([])
      setStats(null)
      return
    }

    const fetchHistory = async () => {
      try {
        setLoading(true)
        setError(null)

        console.log('[v0] Fetching analysis history with token')

        const response = await fetch('/api/analysis/history?limit=100', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          if (response.status === 401) {
            setError('Unauthorized - please log in')
            console.log('[v0] Unauthorized - user needs to log in')
            return
          }
          throw new Error('Failed to fetch analysis history')
        }

        const data = await response.json()
        console.log('[v0] Fetched', data.analyses.length, 'analyses')

        // Convert dates and format for display
        const formattedAnalyses: AnalysisHistoryItem[] = data.analyses.map((analysis: any) => ({
          ...analysis,
          createdAt: new Date(analysis.createdAt),
          timestamp: new Date(analysis.createdAt),
          result: {
            isSpam: analysis.classification !== 'LEGITIMATE',
            classification: analysis.classification,
            confidence: analysis.confidence, // Already 0-100
          },
        }))

        setHistory(formattedAnalyses)
        setStats(data.stats)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        console.error('[v0] Error fetching history:', message)
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [isAuthenticated, token])

  return {
    history,
    stats,
    loading,
    error,
  }
}
