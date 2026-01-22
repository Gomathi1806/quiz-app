import { kv } from '@vercel/kv';
import { nanoid } from 'nanoid';
import { Quiz, Vote, UserStats, CreateQuizInput, QuizOption, OPTION_COLORS } from './types';

// Key prefixes for different data types
const KEYS = {
  quiz: (id: string) => `quiz:${id}`,
  userQuizzes: (fid: number) => `user:${fid}:quizzes`,
  userStats: (fid: number) => `user:${fid}:stats`,
  recentQuizzes: 'recent:quizzes',
  popularQuizzes: 'popular:quizzes',
  categoryQuizzes: (category: string) => `category:${category}:quizzes`,
};

// Create a new quiz
export async function createQuiz(
  input: CreateQuizInput,
  creatorFid: number,
  creatorUsername?: string
): Promise<Quiz> {
  const id = nanoid(10);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + input.duration * 60 * 60 * 1000);

  const options: QuizOption[] = input.options.map((opt, index) => ({
    id: nanoid(6),
    text: opt.text,
    color: opt.color || OPTION_COLORS[index % OPTION_COLORS.length],
    isCorrect: opt.isCorrect,
  }));

  const quiz: Quiz = {
    id,
    question: input.question,
    options,
    creatorFid,
    creatorUsername,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    category: input.category,
    difficulty: input.difficulty,
    explanation: input.explanation,
    votes: Object.fromEntries(options.map(opt => [opt.id, 0])),
    voters: [],
    totalVotes: 0,
    correctOptionId: options.find(opt => opt.isCorrect)?.id,
  };

  // Save quiz
  await kv.set(KEYS.quiz(id), quiz);
  
  // Add to user's quizzes
  await kv.lpush(KEYS.userQuizzes(creatorFid), id);
  
  // Add to recent quizzes (keep last 100)
  await kv.lpush(KEYS.recentQuizzes, id);
  await kv.ltrim(KEYS.recentQuizzes, 0, 99);
  
  // Add to category if specified
  if (input.category) {
    await kv.lpush(KEYS.categoryQuizzes(input.category), id);
  }

  // Update user stats
  await incrementUserStat(creatorFid, 'quizzesCreated');

  return quiz;
}

// Get quiz by ID
export async function getQuiz(id: string): Promise<Quiz | null> {
  const quiz = await kv.get<Quiz>(KEYS.quiz(id));
  return quiz;
}

// Vote on a quiz
export async function voteOnQuiz(
  quizId: string,
  optionId: string,
  voterFid: number
): Promise<{ success: boolean; quiz?: Quiz; error?: string; isCorrect?: boolean }> {
  const quiz = await getQuiz(quizId);
  
  if (!quiz) {
    return { success: false, error: 'Quiz not found' };
  }

  // Check if quiz has expired
  if (new Date(quiz.expiresAt) < new Date()) {
    return { success: false, error: 'Quiz has expired' };
  }

  // Check if user already voted
  if (quiz.voters.includes(voterFid)) {
    return { success: false, error: 'You have already voted on this quiz' };
  }

  // Check if option exists
  const option = quiz.options.find(opt => opt.id === optionId);
  if (!option) {
    return { success: false, error: 'Invalid option' };
  }

  // Update votes
  quiz.votes[optionId] = (quiz.votes[optionId] || 0) + 1;
  quiz.voters.push(voterFid);
  quiz.totalVotes += 1;

  // Save updated quiz
  await kv.set(KEYS.quiz(quizId), quiz);

  // Update popular quizzes ranking
  await kv.zadd(KEYS.popularQuizzes, { score: quiz.totalVotes, member: quizId });

  // Update user stats
  await incrementUserStat(voterFid, 'quizzesTaken');
  
  // Check if answer is correct (for quizzes with correct answers)
  const isCorrect = quiz.correctOptionId === optionId;
  if (quiz.correctOptionId) {
    await incrementUserStat(voterFid, 'totalAnswers');
    if (isCorrect) {
      await incrementUserStat(voterFid, 'correctAnswers');
    }
  }

  return { success: true, quiz, isCorrect };
}

// Get user's quizzes
export async function getUserQuizzes(fid: number, limit = 20): Promise<Quiz[]> {
  const quizIds = await kv.lrange<string>(KEYS.userQuizzes(fid), 0, limit - 1);
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get recent quizzes
export async function getRecentQuizzes(limit = 20): Promise<Quiz[]> {
  const quizIds = await kv.lrange<string>(KEYS.recentQuizzes, 0, limit - 1);
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get popular quizzes
export async function getPopularQuizzes(limit = 20): Promise<Quiz[]> {
  const quizIds = await kv.zrange<string[]>(KEYS.popularQuizzes, 0, limit - 1, { rev: true });
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get user stats
export async function getUserStats(fid: number): Promise<UserStats> {
  const stats = await kv.get<UserStats>(KEYS.userStats(fid));
  
  if (!stats) {
    return {
      fid,
      quizzesCreated: 0,
      quizzesTaken: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      streak: 0,
      lastActiveAt: new Date().toISOString(),
    };
  }

  return stats;
}

// Increment user stat
async function incrementUserStat(
  fid: number,
  field: keyof Omit<UserStats, 'fid' | 'username' | 'lastActiveAt'>
): Promise<void> {
  const stats = await getUserStats(fid);
  stats[field] = (stats[field] as number) + 1;
  stats.lastActiveAt = new Date().toISOString();
  await kv.set(KEYS.userStats(fid), stats);
}

// Delete a quiz
export async function deleteQuiz(quizId: string, fid: number): Promise<boolean> {
  const quiz = await getQuiz(quizId);
  
  if (!quiz) return false;
  if (quiz.creatorFid !== fid) return false;

  await kv.del(KEYS.quiz(quizId));
  await kv.lrem(KEYS.userQuizzes(fid), 1, quizId);
  await kv.lrem(KEYS.recentQuizzes, 1, quizId);
  await kv.zrem(KEYS.popularQuizzes, quizId);

  if (quiz.category) {
    await kv.lrem(KEYS.categoryQuizzes(quiz.category), 1, quizId);
  }

  return true;
}

// Get quiz results/stats
export function getQuizResults(quiz: Quiz) {
  const total = quiz.totalVotes;
  const results = quiz.options.map(option => ({
    ...option,
    votes: quiz.votes[option.id] || 0,
    percentage: total > 0 ? Math.round((quiz.votes[option.id] || 0) / total * 100) : 0,
  }));

  return {
    total,
    results,
    winner: results.reduce((max, opt) => opt.votes > max.votes ? opt : max, results[0]),
    isExpired: new Date(quiz.expiresAt) < new Date(),
  };
}
