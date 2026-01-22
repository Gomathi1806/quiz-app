import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

// Use Node.js runtime (not edge) to avoid compatibility issues
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const question = searchParams.get('q') || 'DeFi Quiz';
  const showResults = searchParams.get('results') === 'true';
  const votes = searchParams.get('votes') || '0';

  try {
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
                width: 56,
                height: 56,
                backgroundColor: '#9333ea',
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
              }}
            >
              🧠
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: 'white' }}>
                Newsie DeFi Quiz
              </div>
              <div style={{ fontSize: 16, color: '#888' }}>
                Test your DeFi knowledge
              </div>
            </div>
          </div>

          {/* Question */}
          <div
            style={{
              fontSize: 42,
              fontWeight: 'bold',
              color: '#c084fc',
              marginBottom: 50,
              lineHeight: 1.3,
              flex: 1,
            }}
          >
            {decodeURIComponent(question).slice(0, 120)}
            {question.length > 120 ? '...' : ''}
          </div>

          {/* Options Preview */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginBottom: 40,
            }}
          >
            {['🔵', '🟢', '🟡', '🔴'].map((emoji, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 60,
                  height: 60,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                  fontSize: 28,
                }}
              >
                {emoji}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 24,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div style={{ fontSize: 18, color: '#888' }}>
              {showResults ? `👥 ${votes} votes` : '👆 Tap to answer'}
            </div>
            <div style={{ fontSize: 18, color: '#9333ea' }}>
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
    
    // Fallback image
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
          <div style={{ fontSize: 64, marginBottom: 20 }}>🧠</div>
          <div style={{ fontSize: 36, fontWeight: 'bold' }}>Newsie DeFi Quiz</div>
          <div style={{ fontSize: 24, color: '#9333ea', marginTop: 16 }}>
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
