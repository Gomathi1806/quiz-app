import { ImageResponse } from 'next/og';

export async function GET() {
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
          fontFamily: 'sans-serif',
        }}
      >
        {/* Logo */}
        <div
          style={{
            width: 120,
            height: 120,
            backgroundColor: '#9333ea',
            borderRadius: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 64,
            marginBottom: 30,
          }}
        >
          🧠
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 56,
            fontWeight: 'bold',
            color: 'white',
            marginBottom: 16,
          }}
        >
          Newsie DeFi Quiz
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontSize: 28,
            color: '#c084fc',
            marginBottom: 40,
          }}
        >
          Test Your DeFi Knowledge
        </div>

        {/* Features */}
        <div
          style={{
            display: 'flex',
            gap: 40,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', color: '#888', fontSize: 20 }}>
            ✅ Create Quizzes
          </div>
          <div style={{ display: 'flex', alignItems: 'center', color: '#888', fontSize: 20 }}>
            ✅ Learn DeFi
          </div>
          <div style={{ display: 'flex', alignItems: 'center', color: '#888', fontSize: 20 }}>
            ✅ Compete
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: 30,
            fontSize: 18,
            color: '#9333ea',
          }}
        >
          Powered by newsie.tech
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
