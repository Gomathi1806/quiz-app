import { NextRequest, NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { getPopularQuizzes } from '@/lib/db';

// Leaderboard API
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const timeframe = searchParams.get('timeframe') || 'weekly';

  try {
    // Get all user stats
    const userStatsKeys = await kv.keys('user:*:stats');
    const allStats = await Promise.all(
      userStatsKeys.map(async (key) => {
        const stats = await kv.get<any>(key);
        return stats;
      })
    );

    // Filter by timeframe if needed
    const now = new Date();
    const filteredStats = allStats.filter((stats) => {
      if (!stats) return false;
      if (timeframe === 'alltime') return true;
      
      const lastActive = new Date(stats.lastActiveAt);
      if (timeframe === 'daily') {
        return lastActive.toDateString() === now.toDateString();
      }
      if (timeframe === 'weekly') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return lastActive >= weekAgo;
      }
      return true;
    });

    // Calculate accuracy and sort for players
    const players = filteredStats
      .filter((s) => s && s.quizzesTaken > 0)
      .map((s) => ({
        ...s,
        accuracy: s.totalAnswers > 0
          ? Math.round((s.correctAnswers / s.totalAnswers) * 100)
          : 0,
      }))
      .sort((a, b) => {
        // Sort by correct answers, then accuracy
        if (b.correctAnswers !== a.correctAnswers) {
          return b.correctAnswers - a.correctAnswers;
        }
        return b.accuracy - a.accuracy;
      })
      .slice(0, 20);

    // Sort for creators
    const creators = filteredStats
      .filter((s) => s && s.quizzesCreated > 0)
      .sort((a, b) => b.quizzesCreated - a.quizzesCreated)
      .slice(0, 20);

    // Get popular quizzes
    const quizzes = await getPopularQuizzes(20);
    const topQuizzes = quizzes.map((q) => ({
      id: q.id,
      question: q.question,
      totalVotes: q.totalVotes,
      creatorUsername: q.creatorUsername,
      category: q.category,
    }));

    return NextResponse.json({
      success: true,
      data: {
        players,
        creators,
        quizzes: topQuizzes,
        timeframe,
      },
    });
  } catch (error) {
    console.error('Failed to fetch leaderboard:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
