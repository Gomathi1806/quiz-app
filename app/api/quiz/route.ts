import { NextRequest, NextResponse } from 'next/server';
import { createQuiz, getQuiz, getUserQuizzes, getRecentQuizzes, getPopularQuizzes, deleteQuiz } from '@/lib/db';
import { CreateQuizInput } from '@/lib/types';

// GET - Fetch quiz(es)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const fid = searchParams.get('fid');
  const recent = searchParams.get('recent');
  const popular = searchParams.get('popular');
  const limit = parseInt(searchParams.get('limit') || '20');

  try {
    // Get single quiz by ID
    if (id) {
      const quiz = await getQuiz(id);
      if (!quiz) {
        return NextResponse.json(
          { success: false, error: 'Quiz not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: quiz });
    }

    // Get user's quizzes
    if (fid) {
      const quizzes = await getUserQuizzes(parseInt(fid), limit);
      return NextResponse.json({ success: true, data: quizzes });
    }

    // Get recent quizzes
    if (recent === 'true') {
      const quizzes = await getRecentQuizzes(limit);
      return NextResponse.json({ success: true, data: quizzes });
    }

    // Get popular quizzes
    if (popular === 'true') {
      const quizzes = await getPopularQuizzes(limit);
      return NextResponse.json({ success: true, data: quizzes });
    }

    // Default: return recent quizzes
    const quizzes = await getRecentQuizzes(limit);
    return NextResponse.json({ success: true, data: quizzes });
  } catch (error) {
    console.error('Failed to fetch quiz:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch quiz' },
      { status: 500 }
    );
  }
}

// POST - Create new quiz
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      question,
      options,
      duration,
      category,
      difficulty,
      explanation,
      creatorFid,
      creatorUsername,
    } = body;

    // Validation
    if (!question || !question.trim()) {
      return NextResponse.json(
        { success: false, error: 'Question is required' },
        { status: 400 }
      );
    }

    if (!options || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json(
        { success: false, error: 'At least 2 options are required' },
        { status: 400 }
      );
    }

    if (options.length > 6) {
      return NextResponse.json(
        { success: false, error: 'Maximum 6 options allowed' },
        { status: 400 }
      );
    }

    if (!creatorFid) {
      return NextResponse.json(
        { success: false, error: 'Creator FID is required' },
        { status: 400 }
      );
    }

    // Check for empty options
    for (const opt of options) {
      if (!opt.text || !opt.text.trim()) {
        return NextResponse.json(
          { success: false, error: 'All options must have text' },
          { status: 400 }
        );
      }
    }

    const input: CreateQuizInput = {
      question: question.trim(),
      options: options.map((opt: any) => ({
        text: opt.text.trim(),
        color: opt.color,
        isCorrect: opt.isCorrect,
      })),
      duration: duration || 24,
      category,
      difficulty,
      explanation,
    };

    const quiz = await createQuiz(input, creatorFid, creatorUsername);

    return NextResponse.json({ success: true, data: quiz });
  } catch (error) {
    console.error('Failed to create quiz:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create quiz' },
      { status: 500 }
    );
  }
}

// DELETE - Delete quiz
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const fid = searchParams.get('fid');

  if (!id || !fid) {
    return NextResponse.json(
      { success: false, error: 'Quiz ID and FID are required' },
      { status: 400 }
    );
  }

  try {
    const success = await deleteQuiz(id, parseInt(fid));
    
    if (!success) {
      return NextResponse.json(
        { success: false, error: 'Quiz not found or unauthorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete quiz:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete quiz' },
      { status: 500 }
    );
  }
}
