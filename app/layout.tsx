import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Newsie DeFi Quiz | Test Your DeFi Knowledge',
  description: 'Interactive DeFi safety quizzes powered by Newsie.tech. Test your knowledge on impermanent loss, yield farming, bridges, and more!',
  openGraph: {
    title: 'Newsie DeFi Quiz',
    description: 'Test your DeFi knowledge with interactive quizzes',
    images: ['/og-image.png'],
  },
  other: {
    'fc:frame': 'vNext',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className="font-sans antialiased">
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
