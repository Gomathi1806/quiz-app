import { nanoid } from 'nanoid';
import { Quiz, Vote, UserStats, CreateQuizInput, QuizOption, OPTION_COLORS } from './types';

// ============================================
// Storage Adapter (Vercel KV or In-Memory)
// ============================================

// In-memory storage for local development
const memoryStore: Map<string, any> = new Map();

// Check if KV is available
const isKVAvailable = () => {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
};

// Storage interface
interface KVLike {
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: any) => Promise<void>;
  del: (key: string) => Promise<void>;
  keys: (pattern: string) => Promise<string[]>;
  lpush: (key: string, value: any) => Promise<void>;
  lrange: <T>(key: string, start: number, end: number) => Promise<T[]>;
  ltrim: (key: string, start: number, end: number) => Promise<void>;
  lrem: (key: string, count: number, value: any) => Promise<void>;
  zadd: (key: string, item: { score: number; member: string }) => Promise<void>;
  zrange: <T>(key: string, start: number, end: number, options?: { rev?: boolean }) => Promise<T[]>;
  zrem: (key: string, member: string) => Promise<void>;
}

// Memory-based storage (for local dev)
const memoryKV: KVLike = {
  get: async <T>(key: string) => {
    return memoryStore.get(key) as T | null;
  },
  set: async (key: string, value: any) => {
    memoryStore.set(key, value);
  },
  del: async (key: string) => {
    memoryStore.delete(key);
  },
  keys: async (pattern: string) => {
    const prefix = pattern.replace('*', '');
    return Array.from(memoryStore.keys()).filter(k => k.startsWith(prefix));
  },
  lpush: async (key: string, value: any) => {
    const list = memoryStore.get(key) || [];
    list.unshift(value);
    memoryStore.set(key, list);
  },
  lrange: async <T>(key: string, start: number, end: number) => {
    const list = memoryStore.get(key) || [];
    return list.slice(start, end === -1 ? undefined : end + 1) as T[];
  },
  ltrim: async (key: string, start: number, end: number) => {
    const list = memoryStore.get(key) || [];
    memoryStore.set(key, list.slice(start, end + 1));
  },
  lrem: async (key: string, count: number, value: any) => {
    const list = memoryStore.get(key) || [];
    const index = list.indexOf(value);
    if (index > -1) {
      list.splice(index, 1);
      memoryStore.set(key, list);
    }
  },
  zadd: async (key: string, item: { score: number; member: string }) => {
    const set = memoryStore.get(key) || [];
    const existing = set.findIndex((i: any) => i.member === item.member);
    if (existing > -1) {
      set[existing] = item;
    } else {
      set.push(item);
    }
    set.sort((a: any, b: any) => a.score - b.score);
    memoryStore.set(key, set);
  },
  zrange: async <T>(key: string, start: number, end: number, options?: { rev?: boolean }) => {
    let set = memoryStore.get(key) || [];
    if (options?.rev) {
      set = [...set].reverse();
    }
    return set.slice(start, end === -1 ? undefined : end + 1).map((i: any) => i.member) as T[];
  },
  zrem: async (key: string, member: string) => {
    const set = memoryStore.get(key) || [];
    const index = set.findIndex((i: any) => i.member === member);
    if (index > -1) {
      set.splice(index, 1);
      memoryStore.set(key, set);
    }
  },
};

// Get the appropriate KV instance
async function getKV(): Promise<KVLike> {
  if (isKVAvailable()) {
    try {
      const { kv } = await import('@vercel/kv');
      return kv as unknown as KVLike;
    } catch (e) {
      console.warn('Failed to load Vercel KV, using in-memory storage:', e);
    }
  }
  
  console.log('📦 Using in-memory storage (data will reset on server restart)');
  return memoryKV;
}

// ============================================
// Database Operations
// ============================================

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
  const kv = await getKV();
  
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

  console.log(`✅ Quiz created: ${id}`);
  return quiz;
}

// Get quiz by ID
export async function getQuiz(id: string): Promise<Quiz | null> {
  const kv = await getKV();
  const quiz = await kv.get<Quiz>(KEYS.quiz(id));
  return quiz;
}

// Vote on a quiz
export async function voteOnQuiz(
  quizId: string,
  optionId: string,
  voterFid: number
): Promise<{ success: boolean; quiz?: Quiz; error?: string; isCorrect?: boolean }> {
  const kv = await getKV();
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

  console.log(`✅ Vote recorded for quiz ${quizId}`);
  return { success: true, quiz, isCorrect };
}

// Get user's quizzes
export async function getUserQuizzes(fid: number, limit = 20): Promise<Quiz[]> {
  const kv = await getKV();
  const quizIds = await kv.lrange<string>(KEYS.userQuizzes(fid), 0, limit - 1);
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get recent quizzes
export async function getRecentQuizzes(limit = 20): Promise<Quiz[]> {
  const kv = await getKV();
  const quizIds = await kv.lrange<string>(KEYS.recentQuizzes, 0, limit - 1);
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get popular quizzes
export async function getPopularQuizzes(limit = 20): Promise<Quiz[]> {
  const kv = await getKV();
  const quizIds = await kv.zrange<string>(KEYS.popularQuizzes, 0, limit - 1, { rev: true });
  if (!quizIds.length) return [];

  const quizzes = await Promise.all(
    quizIds.map(id => getQuiz(id))
  );

  return quizzes.filter((q): q is Quiz => q !== null);
}

// Get user stats
export async function getUserStats(fid: number): Promise<UserStats> {
  const kv = await getKV();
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
  const kv = await getKV();
  const stats = await getUserStats(fid);
  stats[field] = (stats[field] as number) + 1;
  stats.lastActiveAt = new Date().toISOString();
  await kv.set(KEYS.userStats(fid), stats);
}

// Delete a quiz
export async function deleteQuiz(quizId: string, fid: number): Promise<boolean> {
  const kv = await getKV();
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

  console.log(`🗑️ Quiz deleted: ${quizId}`);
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
