import { NextResponse } from 'next/server';

export async function GET() {
  const manifest = {
    accountAssociation: {
  header: "eyJmaWQi0jkyNzgwNCwidHlwZSI6ImN1c3RvZHkiLCJrZXkiOiIweC4uLiJ9",  // ← Your FULL header
  payload: "eyJkb21haW4iOiJxdWl6LWFwcC03ZzlwLnZlcmNlbC5hcHAifQ",           // ← Your FULL payload  
  signature: "aIp4A9q49NzH32y2K42gQxr..."                                   // ← Your FULL signature
};
    frame: {
      version: "1",
      name: "Newsie DeFi Quiz",
      iconUrl: "https://quiz-app-7g9p.vercel.app/icon.png",
      homeUrl: "https://quiz-app-7g9p.vercel.app",
      imageUrl: "https://quiz-app-7g9p.vercel.app/og-image.png",
      buttonTitle: "Take Quiz",
      splashImageUrl: "https://quiz-app-7g9p.vercel.app/splash.png",
      splashBackgroundColor: "#1a1a2e"
    }
  };

  return NextResponse.json(manifest);
}
