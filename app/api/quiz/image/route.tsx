import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const question = searchParams.get('q') || 'DeFi Quiz';
  const options = searchParams.get('options') || '';
  const votes = searchParams.get('votes') || '0';
  const showResults = searchParams.get('results') === 'true';

  const optionList = options ? options.split('|').slice(0, 4) : [];
  const colors = ['#3b82f6', '#22c55e', '#eab308', '#ef4444'];
  const emojis = ['🔵', '🟢', '🟡', '🔴'];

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
            padding: 50,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 30,
            }}
          >
            <div
              style={{
                width: 50,
                height: 50,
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
            <div style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>
              Newsie DeFi Quiz
            </div>
          </div>

          {/* Question */}
          <div
            style={{
              fontSize: 36,
              fontWeight: 'bold',
              color: '#c084fc',
              marginBottom: 30,
              lineHeight: 1.3,
            }}
          >
            {decodeURIComponent(question).slice(0, 100)}
            {question.length > 100 ? '...' : ''}
          </div>

          {/* Options */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              flex: 1,
            }}
          >
            {optionList.length > 0 ? (
              optionList.map((option, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: 12,
                    padding: '16px 20px',
                    borderLeft: `4px solid ${colors[i]}`,
                  }}
                >
                  <span style={{ fontSize: 24 }}>{emojis[i]}</span>
                  <span style={{ fontSize: 22, color: 'white' }}>
                    {decodeURIComponent(option).slice(0, 40)}
                    {option.length > 40 ? '...' : ''}
                  </span>
                </div>
              ))
            ) : (
              ['Option A', 'Option B', 'Option C', 'Option D'].map((option, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: 12,
                    padding: '16px 20px',
                    borderLeft: `4px solid ${colors[i]}`,
                  }}
                >
                  <span style={{ fontSize: 24 }}>{emojis[i]}</span>
                  <span style={{ fontSize: 22, color: 'rgba(255,255,255,0.5)' }}>
                    {option}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 20,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              marginTop: 20,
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
    console.error('Image generation error:', error);
    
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
