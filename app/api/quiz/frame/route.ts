import { NextRequest, NextResponse } from 'next/server';
import { getQuiz, voteOnQuiz } from '@/lib/db';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 
                 (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

// Frame POST handler for button clicks
export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const quizId = searchParams.get('id');

  if (!quizId) {
    return createFrameResponse('Error', 'Quiz not found', []);
  }

  try {
    // Parse the frame message
    const body = await request.json();
    const buttonIndex = body.untrustedData?.buttonIndex;
    const fid = body.untrustedData?.fid;

    if (!buttonIndex || !fid) {
      return createFrameResponse('Error', 'Invalid request', []);
    }

    const quiz = await getQuiz(quizId);
    if (!quiz) {
      return createFrameResponse('Error', 'Quiz not found', []);
    }

    // Check if already voted
    if (quiz.voters.includes(fid)) {
      return createResultsFrame(quizId, quiz, fid);
    }

    // Map button index to option (1-4 maps to first 4 options)
    const optionIndex = buttonIndex - 1;
    if (optionIndex < 0 || optionIndex >= quiz.options.length) {
      return createFrameResponse('Error', 'Invalid option', []);
    }

    const selectedOption = quiz.options[optionIndex];

    // Submit vote
    const result = await voteOnQuiz(quizId, selectedOption.id, fid);

    if (!result.success) {
      return createFrameResponse('Error', result.error || 'Failed to vote', []);
    }

    // Return results frame
    return createResultsFrame(quizId, result.quiz!, fid, result.isCorrect, quiz.explanation);
  } catch (error) {
    console.error('Frame POST error:', error);
    return createFrameResponse('Error', 'Something went wrong', []);
  }
}

function createFrameResponse(
  title: string,
  message: string,
  buttons: string[]
) {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${BASE_URL}/api/quiz/image?error=true" />
        <meta property="og:title" content="${title}" />
        <meta property="og:description" content="${message}" />
        ${buttons.map((btn, i) => `
          <meta property="fc:frame:button:${i + 1}" content="${btn}" />
        `).join('')}
      </head>
      <body></body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' },
  });
}

function createResultsFrame(
  quizId: string,
  quiz: any,
  fid: number,
  isCorrect?: boolean,
  explanation?: string
) {
  const totalVotes = quiz.totalVotes;
  const results = quiz.options.map((opt: any) => ({
    ...opt,
    votes: quiz.votes[opt.id] || 0,
    percentage: totalVotes > 0
      ? Math.round((quiz.votes[opt.id] || 0) / totalVotes * 100)
      : 0,
  }));

  // Create result message
  let resultMessage = `Thanks for voting! ${totalVotes} total votes`;
  if (quiz.correctOptionId !== undefined) {
    resultMessage = isCorrect
      ? `🎉 Correct! ${explanation || ''}`
      : `❌ Not quite. ${explanation || ''}`;
  }

  const imageUrl = `${BASE_URL}/api/quiz/image?id=${quizId}&results=true`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta property="fc:frame" content="vNext" />
        <meta property="fc:frame:image" content="${imageUrl}" />
        <meta property="fc:frame:image:aspect_ratio" content="1.91:1" />
        <meta property="og:title" content="Quiz Results" />
        <meta property="og:description" content="${resultMessage.slice(0, 100)}" />
        <meta property="fc:frame:button:1" content="🔄 Take Another Quiz" />
        <meta property="fc:frame:button:1:action" content="link" />
        <meta property="fc:frame:button:1:target" content="${BASE_URL}" />
        <meta property="fc:frame:button:2" content="📤 Share" />
        <meta property="fc:frame:button:2:action" content="link" />
        <meta property="fc:frame:button:2:target" content="https://warpcast.com/~/compose?text=🧠 DeFi Quiz! ${encodeURIComponent(quiz.question.slice(0, 100))}...%0A%0A&embeds[]=${encodeURIComponent(`${BASE_URL}/quiz/${quizId}`)}" />
      </head>
      <body></body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' },
  });
}
