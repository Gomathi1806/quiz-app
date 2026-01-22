'use client';

import { useState, useEffect } from 'react';
import { useFarcasterFrame } from '@/lib/farcaster';

interface LeaderboardUser {
  fid: number;
  username?: string;
  quizzesCreated: number;
  quizzesTaken: number;
  correctAnswers: number;
  totalAnswers: number;
  accuracy: number;
  streak: number;
}

interface TopQuiz {
  id: string;
  question: string;
  totalVotes: number;
  creatorUsername?: string;
  category?: string;
}

export default function LeaderboardPage() {
  const { fid, isLoaded } = useFarcasterFrame();
  const [activeTab, setActiveTab] = useState<'creators' | 'players' | 'quizzes'>('players');
  const [topCreators, setTopCreators] = useState<LeaderboardUser[]>([]);
  const [topPlayers, setTopPlayers] = useState<LeaderboardUser[]>([]);
  const [topQuizzes, setTopQuizzes] = useState<TopQuiz[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'alltime'>('weekly');

  useEffect(() => {
    loadLeaderboard();
  }, [timeframe]);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?timeframe=${timeframe}`);
      const data = await res.json();
      if (data.success) {
        setTopCreators(data.data.creators || []);
        setTopPlayers(data.data.players || []);
        setTopQuizzes(data.data.quizzes || []);
        if (fid) {
          const myPlayerRank = data.data.players?.findIndex((p: any) => p.fid === fid);
          setMyRank(myPlayerRank >= 0 ? myPlayerRank + 1 : null);
        }
      }
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    }
    setIsLoading(false);
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-600/20 to-yellow-500/10 border-yellow-500/50';
    if (rank === 2) return 'bg-gradient-to-r from-gray-400/20 to-gray-300/10 border-gray-400/50';
    if (rank === 3) return 'bg-gradient-to-r from-orange-600/20 to-orange-500/10 border-orange-500/50';
    return 'bg-dark-200 border-dark-300';
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <header className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center gap-3">
          <a href="/" className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <span className="text-xl">🏆</span>
          </a>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Leaderboard</h1>
            <p className="text-xs text-gray-500">Top DeFi Quiz Champions</p>
          </div>
        </div>
      </header>

      {/* Timeframe selector */}
      <div className="max-w-2xl mx-auto mb-4">
        <div className="flex bg-dark-200 rounded-lg p-1 w-fit">
          {[
            { id: 'daily', label: 'Today' },
            { id: 'weekly', label: 'This Week' },
            { id: 'alltime', label: 'All Time' },
          ].map((tf) => (
            <button
              key={tf.id}
              onClick={() => setTimeframe(tf.id as any)}
              className={`px-4 py-2 rounded-md text-sm transition-all ${
                timeframe === tf.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab selector */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex bg-dark-200 rounded-xl p-1">
          {[
            { id: 'players', label: '🎯 Top Players', desc: 'Most accurate' },
            { id: 'creators', label: '✏️ Top Creators', desc: 'Most quizzes' },
            { id: 'quizzes', label: '🔥 Hot Quizzes', desc: 'Most votes' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading leaderboard...</p>
          </div>
        ) : (
          <>
            {/* My Rank Banner */}
            {myRank && activeTab === 'players' && (
              <div className="card bg-gradient-to-r from-primary-900/50 to-primary-800/30 border-primary-600/50 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Your Rank</p>
                    <p className="text-2xl font-bold text-primary-400">
                      {getRankEmoji(myRank)} #{myRank}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">Keep playing to climb!</p>
                  </div>
                </div>
              </div>
            )}

            {/* Top Players */}
            {activeTab === 'players' && (
              <div className="space-y-3">
                {topPlayers.length === 0 ? (
                  <div className="card text-center py-12">
                    <p className="text-4xl mb-4">🎯</p>
                    <p className="text-gray-400">No players yet. Be the first!</p>
                    <a href="/" className="btn-primary inline-block mt-4">
                      Take a Quiz
                    </a>
                  </div>
                ) : (
                  topPlayers.map((user, index) => (
                    <div
                      key={user.fid}
                      className={`p-4 rounded-xl border-2 transition-all ${getRankStyle(index + 1)}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-2xl font-bold w-12 text-center">
                          {getRankEmoji(index + 1)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-white">
                            @{user.username || `fid:${user.fid}`}
                          </p>
                          <div className="flex gap-4 text-sm text-gray-400 mt-1">
                            <span>✅ {user.correctAnswers} correct</span>
                            <span>📊 {user.accuracy}% accuracy</span>
                            <span>🔥 {user.streak} streak</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary-400">
                            {user.quizzesTaken}
                          </p>
                          <p className="text-xs text-gray-500">quizzes taken</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Top Creators */}
            {activeTab === 'creators' && (
              <div className="space-y-3">
                {topCreators.length === 0 ? (
                  <div className="card text-center py-12">
                    <p className="text-4xl mb-4">✏️</p>
                    <p className="text-gray-400">No creators yet. Be the first!</p>
                    <a href="/" className="btn-primary inline-block mt-4">
                      Create a Quiz
                    </a>
                  </div>
                ) : (
                  topCreators.map((user, index) => (
                    <div
                      key={user.fid}
                      className={`p-4 rounded-xl border-2 transition-all ${getRankStyle(index + 1)}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-2xl font-bold w-12 text-center">
                          {getRankEmoji(index + 1)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-white">
                            @{user.username || `fid:${user.fid}`}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            Quiz master
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary-400">
                            {user.quizzesCreated}
                          </p>
                          <p className="text-xs text-gray-500">quizzes created</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Top Quizzes */}
            {activeTab === 'quizzes' && (
              <div className="space-y-3">
                {topQuizzes.length === 0 ? (
                  <div className="card text-center py-12">
                    <p className="text-4xl mb-4">🔥</p>
                    <p className="text-gray-400">No quizzes yet. Create the first!</p>
                    <a href="/" className="btn-primary inline-block mt-4">
                      Create a Quiz
                    </a>
                  </div>
                ) : (
                  topQuizzes.map((quiz, index) => (
                    <a
                      key={quiz.id}
                      href={`/quiz/${quiz.id}`}
                      className={`block p-4 rounded-xl border-2 transition-all hover:scale-[1.02] ${getRankStyle(index + 1)}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="text-2xl font-bold w-12 text-center pt-1">
                          {getRankEmoji(index + 1)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-primary-400 line-clamp-2">
                            {quiz.question}
                          </p>
                          <div className="flex gap-3 text-sm text-gray-400 mt-2">
                            {quiz.creatorUsername && (
                              <span>by @{quiz.creatorUsername}</span>
                            )}
                            {quiz.category && (
                              <span className="px-2 py-0.5 bg-dark-300 rounded-full text-xs">
                                {quiz.category}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary-400">
                            {quiz.totalVotes}
                          </p>
                          <p className="text-xs text-gray-500">votes</p>
                        </div>
                      </div>
                    </a>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto mt-12 text-center">
        <a href="/" className="text-primary-500 hover:text-primary-400 text-sm">
          ← Back to Quizzes
        </a>
        <p className="text-gray-600 text-sm mt-4">
          Powered by{' '}
          <a href="https://newsie.tech" className="text-primary-500 hover:text-primary-400">
            newsie.tech
          </a>
        </p>
      </footer>
    </div>
  );
}
