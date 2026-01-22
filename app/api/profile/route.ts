import { NextRequest, NextResponse } from 'next/server';
import { getUserStats } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fid = searchParams.get('fid');

  if (!fid) {
    return NextResponse.json(
      { success: false, error: 'FID is required' },
      { status: 400 }
    );
  }

  try {
    const stats = await getUserStats(parseInt(fid));
    
    // Calculate accuracy
    const accuracy = stats.totalAnswers > 0
      ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100)
      : 0;

    return NextResponse.json({
      success: true,
      data: {
        ...stats,
        accuracy,
      },
    });
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}
