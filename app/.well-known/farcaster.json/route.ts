import { NextResponse } from 'next/server';

export async function GET() {
  const manifest = {
    accountAssociation: {
      header: "eyJmaWQiOjkyNzgwNCwidHlwZSI6ImN1c3RvZHkiLCJrZXkiOiIweEUzMDVlQjFiYzI2ZDcwN2I4NzE1YzMwOTBBZTk3NUFCMWY1MERhOTAifQ",  // YOUR FULL VALUE
      payload: "eyJkb21haW4iOiJxdWl6LWFwcC03ZzlwLnZlcmNlbC5hcHAifQ",            // YOUR FULL VALUE
      signature: "aIp4A9q49NzH32y2K42gQxrv5G7CEhh25FIH6RMnavFvz+Rcik82mEHpA+8BNZ4P4fYb2uDkPNRFNfdG0vH1bRw="                                    // YOUR FULL VALUE
    },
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
