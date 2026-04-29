import { NextRequest, NextResponse } from 'next/server';
import { analyzeEmailLinks } from '@/lib/link-analyzer';
import { validateEmail } from '@/lib/security';

interface AnalysisResult {
  isSpam: boolean;
  classification: 'LEGITIMATE' | 'SUSPICIOUS' | 'PHISHING';
  confidence: number;
  riskScore: number;
  riskFactors: string[];
  analysis: string;
  links: any[];
  phishingRiskScore: number;
  suspiciousLinkCount: number;
  criticalLinkCount: number;
  contentAnalysis: {
    urgencyIndicators: string[];
    spoofingIndicators: string[];
    paymentRequestIndicators: string[];
    impersonationIndicators: string[];
  };
  headers?: {
    spf?: string;
    dkim?: string;
    dmarc?: string;
  };
  confidenceBreakdown?: {
    [key: string]: number;
  };
}

// Enhanced phishing indicators database
const PHISHING_KEYWORDS = {
  urgency: ['urgent', 'immediately', 'act now', 'verify now', 'confirm identity', 'validate account', 'update required', 'limited time', 'expires'],
  payment: ['payment', 'credit card', 'banking', 'account', 'update payment', 'billing', 'refund'],
  spoofing: ['confirm', 'verify', 'validate', 'authenticate', 'click here', 'reset password', 'confirm password'],
  impersonation: ['dear customer', 'dear user', 'dear member', 'account holder', 'valued customer'],
};

const SUSPICIOUS_PHRASE_PATTERNS = [
  /congratulations[,.]?\s*(you|your)/i,
  /claim\s+(your\s+)?(prize|reward|winnings)/i,
  /verify\s+(your\s+)?(account|identity|credentials)/i,
  /confirm\s+(your\s+)?(password|credentials|information)/i,
  /update\s+(your\s+)?(payment|billing|card)/i,
  /suspicious\s+(activity|transaction|login)/i,
  /re-?activate\s+(your\s+)?account/i,
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email_content } = body;

    if (!email_content || typeof email_content !== 'string') {
      return NextResponse.json(
        { error: 'Invalid email content provided' },
        { status: 400 }
      );
    }

    if (email_content.length < 20) {
      return NextResponse.json(
        { error: 'Email content too short for analysis' },
        { status: 400 }
      );
    }

    console.log('[v0] Starting comprehensive email analysis...');

    // ============ LINK ANALYSIS ============
    const linkAnalysis = analyzeEmailLinks(email_content);
    const contentLower = email_content.toLowerCase();
    let riskScore = 0;
    const allIndicators: string[] = [];

    // Content analysis categories
    const contentAnalysis = {
      urgencyIndicators: [] as string[],
      spoofingIndicators: [] as string[],
      paymentRequestIndicators: [] as string[],
      impersonationIndicators: [] as string[],
    };

    // ============ URGENCY LANGUAGE ANALYSIS ============
    PHISHING_KEYWORDS.urgency.forEach(keyword => {
      if (contentLower.includes(keyword)) {
        contentAnalysis.urgencyIndicators.push(`Contains urgency keyword: "${keyword}"`);
        riskScore += 8;
      }
    });

    // ============ PAYMENT REQUEST ANALYSIS ============
    PHISHING_KEYWORDS.payment.forEach(keyword => {
      if (contentLower.includes(keyword)) {
        contentAnalysis.paymentRequestIndicators.push(`Payment-related keyword: "${keyword}"`);
        riskScore += 12;
      }
    });

    // ============ SPOOFING INDICATOR ANALYSIS ============
    PHISHING_KEYWORDS.spoofing.forEach(keyword => {
      if (contentLower.includes(keyword)) {
        contentAnalysis.spoofingIndicators.push(`Spoofing indicator: "${keyword}"`);
        riskScore += 10;
      }
    });

    // ============ IMPERSONATION ANALYSIS ============
    PHISHING_KEYWORDS.impersonation.forEach(keyword => {
      if (contentLower.includes(keyword)) {
        contentAnalysis.impersonationIndicators.push(`Impersonation pattern: "${keyword}"`);
        riskScore += 15;
      }
    });

    // ============ SUSPICIOUS PHRASE PATTERNS ============
    SUSPICIOUS_PHRASE_PATTERNS.forEach(pattern => {
      if (pattern.test(email_content)) {
        allIndicators.push(`Matched suspicious phrase pattern: ${pattern.source.substring(0, 40)}...`);
        riskScore += 15;
      }
    });

    // ============ LINK-BASED RISK ASSESSMENT ============
    if (linkAnalysis.criticalLinkCount > 0) {
      allIndicators.push(`${linkAnalysis.criticalLinkCount} CRITICAL RISK link(s) detected`);
      riskScore += linkAnalysis.criticalLinkCount * 25;
    }

    if (linkAnalysis.suspiciousLinkCount > 0) {
      allIndicators.push(`${linkAnalysis.suspiciousLinkCount} suspicious link(s) detected`);
      riskScore += Math.min(linkAnalysis.suspiciousLinkCount * 15, 40);
    }

    if (linkAnalysis.links.length > 10) {
      allIndicators.push('Excessive number of links in email');
      riskScore += 20;
    }

    // ============ SENDER ANALYSIS ============
    const fromMatch = email_content.match(/From:\s*([^\n<]+(?:<[^>]+>)?)/i);
    if (fromMatch) {
      const sender = fromMatch[1];
      
      // Check for generic sender
      if (/noreply|no-reply|donotreply|notifications/.test(sender)) {
        allIndicators.push('Generic/automated sender address');
        riskScore += 10;
      }
      
      // Check for suspicious sender format
      if (/\d{10,}/.test(sender)) {
        allIndicators.push('Sender contains suspicious numeric string');
        riskScore += 12;
      }
    }

    // ============ ENCODING AND OBFUSCATION ============
    if (email_content.includes('&#') || email_content.includes('&#x')) {
      allIndicators.push('HTML entity encoding detected (potential obfuscation)');
      riskScore += 15;
    }

    if ((email_content.match(/base64|B64/gi) || []).length > 2) {
      allIndicators.push('Multiple base64 references (potential malware)');
      riskScore += 20;
    }

    // ============ ATTACHMENT ANALYSIS ============
    const attachmentMatch = email_content.match(/attachment|attach|file|document/gi);
    if (attachmentMatch && attachmentMatch.length > 0) {
      allIndicators.push(`${attachmentMatch.length} attachment reference(s) found`);
      if (linkAnalysis.links.length > 3) {
        riskScore += 10;
      }
    }

    // ============ FINAL SCORING AND CLASSIFICATION ============
    // Clamp risk score to 0-100
    riskScore = Math.min(Math.max(riskScore, 0), 100);
    
    let classification: 'LEGITIMATE' | 'SUSPICIOUS' | 'PHISHING' = 'LEGITIMATE';
    let confidence = 0;

    // Calculate confidence based on classification (0-100 scale)
    if (riskScore >= 70) {
      classification = 'PHISHING';
      confidence = Math.min(riskScore, 95); // High confidence in phishing detection
    } else if (riskScore >= 40) {
      classification = 'SUSPICIOUS';
      confidence = Math.round(riskScore / 2); // Medium confidence
    } else {
      classification = 'LEGITIMATE';
      confidence = Math.max(100 - riskScore, 20); // High confidence in legitimacy
    }

    // Ensure confidence is always 0-100
    confidence = Math.min(Math.max(confidence, 0), 100);

    // Clamp breakdown values to 0-100
    const urgencyFactor = Math.min(contentAnalysis.urgencyIndicators.length * 10, 100);
    const paymentRisk = Math.min(contentAnalysis.paymentRequestIndicators.length * 15, 100);
    const linkRisk = Math.min(linkAnalysis.phishingRiskScore || 0, 100);

    const result: AnalysisResult = {
      isSpam: classification !== 'LEGITIMATE',
      classification,
      confidence, // Already 0-100, NOT multiplied by 100 in display
      riskScore,
      riskFactors: allIndicators,
      analysis: generateAnalysisSummary(classification, riskScore, linkAnalysis),
      links: linkAnalysis.links,
      phishingRiskScore: linkRisk,
      suspiciousLinkCount: linkAnalysis.suspiciousLinkCount,
      criticalLinkCount: linkAnalysis.criticalLinkCount,
      contentAnalysis,
      headers: {
        spf: 'Not verified',
        dkim: 'Not verified',
        dmarc: 'Not verified',
      },
      confidenceBreakdown: {
        contentRisk: riskScore,
        linkRisk: linkRisk,
        urgencyFactor: urgencyFactor,
        paymentRisk: paymentRisk,
      },
    };

    console.log('[v0] Analysis complete:', {
      classification,
      riskScore,
      confidence,
      totalIndicators: allIndicators.length,
      criticalLinks: linkAnalysis.criticalLinkCount,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('[v0] Email analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to analyze email',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

function generateAnalysisSummary(
  classification: string,
  riskScore: number,
  linkAnalysis: any
): string {
  const criticalLinks = linkAnalysis.criticalLinkCount || 0;
  const suspiciousLinks = linkAnalysis.suspiciousLinkCount || 0;

  if (classification === 'PHISHING') {
    let reasons = 'This email shows strong PHISHING indicators:';
    if (criticalLinks > 0) reasons += ` ${criticalLinks} critical link(s) detected.`;
    if (suspiciousLinks > 0) reasons += ` ${suspiciousLinks} suspicious link(s).`;
    if (riskScore > 80) reasons += ' Multiple risk factors present.';
    return reasons;
  } else if (classification === 'SUSPICIOUS') {
    return `This email contains SUSPICIOUS indicators (Risk: ${riskScore}/100). Review links and sender carefully before interacting.`;
  } else {
    return `This email appears LEGITIMATE (Risk: ${riskScore}/100). However, always verify sender before clicking links or downloading attachments.`;
  }
}
