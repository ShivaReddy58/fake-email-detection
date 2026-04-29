import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { saveAnalysis, AnalysisDocument } from '@/lib/models/user';

interface SaveAnalysisRequest {
  emailContent: string;
  subject?: string;
  sender?: string;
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
  tags?: string[];
}

function extractUserIdFromToken(request: NextRequest): string | null {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const decoded = jwt.verify(token, secret) as any;
    return decoded.userId;
  } catch (error) {
    console.error('[v0] Token verification error:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify user authentication
    const userId = extractUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - invalid or missing token' },
        { status: 401 }
      );
    }

    const body: SaveAnalysisRequest = await request.json();
    const {
      emailContent,
      subject,
      sender,
      classification,
      confidence,
      riskScore,
      riskFactors,
      analysis,
      links,
      phishingRiskScore,
      suspiciousLinkCount,
      criticalLinkCount,
      contentAnalysis,
      tags = [],
    } = body;

    // Validate required fields
    if (!emailContent || !classification) {
      return NextResponse.json(
        { error: 'Email content and classification are required' },
        { status: 400 }
      );
    }

    console.log('[v0] Saving analysis for user:', userId);

    // Create analysis document
    const analysisDoc: Omit<AnalysisDocument, '_id'> = {
      userId,
      emailContent,
      subject,
      sender,
      classification,
      confidence: Math.min(Math.max(confidence, 0), 100),
      riskScore: Math.min(Math.max(riskScore, 0), 100),
      riskFactors,
      analysis,
      links,
      phishingRiskScore: Math.min(Math.max(phishingRiskScore, 0), 100),
      suspiciousLinkCount,
      criticalLinkCount,
      contentAnalysis,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags,
    };

    // Save to MongoDB
    const savedAnalysis = await saveAnalysis(analysisDoc);

    console.log('[v0] Analysis saved successfully:', savedAnalysis._id);

    return NextResponse.json(
      {
        success: true,
        analysisId: savedAnalysis._id,
        message: 'Email analysis saved successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[v0] Save analysis error:', error);
    return NextResponse.json(
      {
        error: 'Failed to save analysis',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
