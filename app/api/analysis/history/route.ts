import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { getUserAnalyses, getUserAnalysisStats } from '@/lib/models/user';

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

export async function GET(request: NextRequest) {
  try {
    // Verify user authentication
    const userId = extractUserIdFromToken(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - invalid or missing token' },
        { status: 401 }
      );
    }

    // Get limit from query params
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 500);

    console.log('[v0] Fetching analyses for user:', userId);

    // Get analyses and stats
    const [analyses, stats] = await Promise.all([
      getUserAnalyses(userId, limit),
      getUserAnalysisStats(userId),
    ]);

    console.log('[v0] Fetched', analyses.length, 'analyses for user');

    return NextResponse.json(
      {
        success: true,
        analyses,
        stats,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[v0] Fetch analyses error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch analyses',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
