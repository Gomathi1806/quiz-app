import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { getQuiz } from '@/lib/db';
import { COLOR_EMOJI } from '@/lib/types';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const showResults = searchParams.get('results') === 'true';

  if (!id) {
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            backgroundColor: '#1a1a2e',
            color: 'white',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 20 }}>🧠</div>
          <div style={{ fontSize: 32, fontWeight: 'bold' }}>Newsie DeFi Quiz</div>
          <div style={{ fontSize: 20, color: '#888', marginTop: 10 }}>
            Quiz not found
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  }

  try {
    const quiz = await getQuiz(id);

    if (!quiz) {
      return new ImageResponse(
        (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              backgroundColor: '#1a1a2e',
              color: 'white',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 20 }}>😕</div>
            <div style={{ fontSize: 32, fontWeight: 'bold' }}>Quiz not found</div>
          </div>
        ),
        {
          width: 1200,
          height: 630,
        }
      );
    }

    // Calculate results if showing results
    const results = showResults
      ? quiz.options.map(opt => ({
          ...opt,
          votes: quiz.votes[opt.id] || 0,
          percentage: quiz.totalVotes > 0
            ? Math.round((quiz.votes[opt.id] || 0) / quiz.totalVotes * 100)
            : 0,
        }))
      : null;

    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: '100%',
            backgroundColor: '#1a1a2e',
            padding: 60,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 40,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                backgroundColor: '#9333ea',
                borderRadius: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
              }}
            >
              🧠
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>
                Newsie DeFi Quiz
              </div>
              <div style={{ fontSize: 14, color: '#888' }}>
                {quiz.category ? quiz.category.replace('-', ' ') : 'DeFi Safety'}
                {quiz.difficulty && ` • ${'⭐'.repeat(quiz.difficulty === 'easy' ? 1 : quiz.difficulty === 'medium' ? 2 : 3)}`}
              </div>
            </div>
          </div>

          {/* Question */}
          <div
            style={{
              fontSize: 36,
              fontWeight: 'bold',
              color: '#c084fc',
              marginBottom: 40,
              lineHeight: 1.3,
            }}
          >
            {quiz.question.length > 120
              ? quiz.question.slice(0, 117) + '...'
              : quiz.question}
          </div>

          {/* Options */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {quiz.options.slice(0, 4).map((option, index) => {
              const result = results?.find(r => r.id === option.id);
              const isCorrect = quiz.correctOptionId === option.id;

              return (
                <div
                  key={option.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '16px 24px',
                    backgroundColor: showResults && isCorrect
                      ? 'rgba(34, 197, 94, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    borderRadius: 12,
                    border: showResults && isCorrect
                      ? '2px solid rgba(34, 197, 94, 0.5)'
                      : '2px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ fontSize: 24 }}>{COLOR_EMOJI[option.color]}</div>
                  <div
                    style={{
                      flex: 1,
                      fontSize: 20,
                      color: 'white',
                    }}
                  >
                    {option.text.length > 50
                      ? option.text.slice(0, 47) + '...'
                      : option.text}
                  </div>
                  {showResults && result && (
                    <div
                      style={{
                        fontSize: 18,
                        color: '#888',
                      }}
                    >
                      {result.percentage}%
                    </div>
                  )}
                  {showResults && isCorrect && (
                    <div style={{ color: '#22c55e', fontSize: 20 }}>✓</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 'auto',
              paddingTop: 24,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div style={{ fontSize: 16, color: '#888' }}>
              👥 {quiz.totalVotes} vote{quiz.totalVotes !== 1 ? 's' : ''}
              {quiz.creatorUsername && ` • by @${quiz.creatorUsername}`}
            </div>
            <div style={{ fontSize: 16, color: '#9333ea' }}>
              newsie.tech
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (error) {
    console.error('Failed to generate image:', error);
    
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            backgroundColor: '#1a1a2e',
            color: 'white',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 20 }}>🧠</div>
          <div style={{ fontSize: 32, fontWeight: 'bold' }}>Newsie DeFi Quiz</div>
          <div style={{ fontSize: 20, color: '#9333ea', marginTop: 10 }}>
            Test your DeFi knowledge!
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  }
}
