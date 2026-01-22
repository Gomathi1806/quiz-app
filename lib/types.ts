// Quiz types
export interface QuizOption {
  id: string;
  text: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'cyan';
  isCorrect?: boolean;
}

export interface Quiz {
  id: string;
  question: string;
  options: QuizOption[];
  creatorFid: number;
  creatorUsername?: string;
  createdAt: string;
  expiresAt: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  explanation?: string;
  votes: Record<string, number>; // optionId -> vote count
  voters: number[]; // FIDs who have voted
  totalVotes: number;
  correctOptionId?: string; // For quizzes with correct answers
}

export interface Vote {
  quizId: string;
  optionId: string;
  voterFid: number;
  votedAt: string;
}

export interface UserStats {
  fid: number;
  username?: string;
  quizzesCreated: number;
  quizzesTaken: number;
  correctAnswers: number;
  totalAnswers: number;
  streak: number;
  lastActiveAt: string;
}

export interface CreateQuizInput {
  question: string;
  options: Array<{
    text: string;
    color: QuizOption['color'];
    isCorrect?: boolean;
  }>;
  duration: number; // in hours
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

export interface FarcasterUser {
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Frame context from Farcaster
export interface FrameContext {
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

// Color mapping
export const OPTION_COLORS: QuizOption['color'][] = ['blue', 'green', 'yellow', 'red', 'purple', 'cyan'];

export const COLOR_CLASSES: Record<QuizOption['color'], string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
  cyan: 'bg-cyan-500',
};

export const COLOR_EMOJI: Record<QuizOption['color'], string> = {
  blue: '🔵',
  green: '🟢',
  yellow: '🟡',
  red: '🔴',
  purple: '🟣',
  cyan: '🔵',
};
