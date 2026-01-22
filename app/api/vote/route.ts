import { NextRequest, NextResponse } from 'next/server';
import { voteOnQuiz } from '@/lib/db';

// POST - Submit vote
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { quizId, optionId, voterFid } = body;

    // Validation
    if (!quizId) {
      return NextResponse.json(
        { success: false, error: 'Quiz ID is required' },
        { status: 400 }
      );
    }

    if (!optionId) {
      return NextResponse.json(
        { success: false, error: 'Option ID is required' },
        { status: 400 }
      );
    }

    if (!voterFid) {
      return NextResponse.json(
        { success: false, error: 'Voter FID is required' },
        { status: 400 }
      );
    }

    const result = await voteOnQuiz(quizId, optionId, voterFid);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        quiz: result.quiz,
        isCorrect: result.isCorrect,
      },
    });
  } catch (error) {
    console.error('Failed to submit vote:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit vote' },
      { status: 500 }
    );
  }
}
