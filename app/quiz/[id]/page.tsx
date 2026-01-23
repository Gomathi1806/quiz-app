import { Metadata } from 'next';
import QuizVoter from './QuizVoter';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://quiz-app-7g9p.vercel.app';
  
  let title = 'Newsie DeFi Quiz';
  let description = 'Test your DeFi knowledge!';
  let question = 'DeFi Quiz';
  let options = '';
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
      
      if (data.data.options && data.data.options.length > 0) {
        options = data.data.options.map((opt: any) => opt.text).join('|');
      }
    }
  } catch (e) {
    console.error('Failed to fetch quiz for metadata:', e);
  }

  const encodedQuestion = encodeURIComponent(question.slice(0, 150));
  const encodedOptions = encodeURIComponent(options);
  const imageUrl = `${baseUrl}/api/quiz/image?q=${encodedQuestion}&options=${encodedOptions}&votes=${votes}`;

  const miniAppEmbed = {
    version: "1",
    imageUrl: imageUrl,
    button: {
      title: "Take Quiz",
      action: {
        type: "launch_frame",
        name: "Newsie DeFi Quiz",
        url: `${baseUrl}/quiz/${params.id}`,
        splashImageUrl: `${baseUrl}/splash.png`,
        splashBackgroundColor: "#1a1a2e"
      }
    }
  };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [imageUrl],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    other: {
      'fc:miniapp': JSON.stringify(miniAppEmbed),
    },
  };
}

export default function QuizPage({ params }: Props) {
  return <QuizVoter quizId={params.id} />;
}
