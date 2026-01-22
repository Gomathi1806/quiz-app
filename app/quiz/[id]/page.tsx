import { Metadata } from 'next';
import QuizVoter from './QuizVoter';

interface Props {
  params: { id: string };
}

// Generate Frame metadata for sharing
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
                  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
  
  // Fetch quiz data for metadata
  let title = 'Newsie DeFi Quiz';
  let description = 'Test your DeFi knowledge!';
  let question = 'DeFi Quiz';
  let votes = '0';
  
  try {
    const res = await fetch(`${baseUrl}/api/quiz?id=${params.id}`, {
      cache: 'no-store',
    });
    const data = await res.json();
    if (data.success && data.data) {
      title = data.data.question.slice(0, 60);
      description = `Vote now! ${data.data.totalVotes} votes so far.`;
      question = data.data.question;
      votes = String(data.data.totalVotes || 0);
    }
  } catch (e) {
    console.error('Failed to fetch quiz for metadata:', e);
  }

  // Pass question to image generator via URL params
  const encodedQuestion = encodeURIComponent(question.slice(0, 150));
  const frameImageUrl = `${baseUrl}/api/quiz/image?id=${params.id}&q=${encodedQuestion}&votes=${votes}`;
  const framePostUrl = `${baseUrl}/api/quiz/frame?id=${params.id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [frameImageUrl],
    },
    other: {
      // Farcaster Frame v2 metadata
      'fc:frame': 'vNext',
      'fc:frame:image': frameImageUrl,
      'fc:frame:image:aspect_ratio': '1.91:1',
      'fc:frame:post_url': framePostUrl,
      'fc:frame:button:1': '🔵 A',
      'fc:frame:button:2': '🟢 B',
      'fc:frame:button:3': '🟡 C',
      'fc:frame:button:4': '🔴 D',
    },
  };
}

export default function QuizPage({ params }: Props) {
  return <QuizVoter quizId={params.id} />;
}
