'use client';

import { useState, useEffect } from 'react';
import { useFarcasterFrame, getBaseUrl } from '@/lib/farcaster';
import { Quiz, COLOR_EMOJI } from '@/lib/types';

interface UserProfile {
  fid: number;
  username?: string;
  quizzesCreated: number;
  quizzesTaken: number;
  correctAnswers: number;
  totalAnswers: number;
  streak: number;
  accuracy: number;
}

export default function ProfilePage({ params }: { params: { fid: string } }) {
  const profileFid = parseInt(params.fid);
  const { fid: myFid, isLoaded } = useFarcasterFrame();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'created' | 'stats'>('created');

  const isOwnProfile = myFid === profileFid;

  useEffect(() => {
    loadProfile();
  }, [profileFid]);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      // Load user stats
      const statsRes = await fetch(`/api/profile?fid=${profileFid}`);
      const statsData = await statsRes.json();
      if (statsData.success) {
        setProfile(statsData.data);
      }

      // Load user's quizzes
      const quizzesRes = await fetch(`/api/quiz?fid=${profileFid}`);
      const quizzesData = await quizzesRes.json();
      if (quizzesData.success) {
        setQuizzes(quizzesData.data);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
    setIsLoading(false);
  };

  const shareProfile = () => {
    const text = `Check out ${profile?.username ? `@${profile.username}'s` : 'this'} DeFi Quiz profile! 🧠

📊 ${profile?.quizzesCreated} quizzes created
🎯 ${profile?.accuracy}% accuracy
🔥 ${profile?.streak} streak

${getBaseUrl()}/profile/${profileFid}`;
    
    window.open(
      `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}`,
      '_blank'
    );
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="text-4xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-white mb-2">Profile Not Found</h2>
          <p className="text-gray-400 mb-6">This user hasn't taken any quizzes yet.</p>
          <a href="/" className="btn-primary inline-block">
            Browse Quizzes
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <header className="max-w-2xl mx-auto mb-6">
        <a href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <span className="text-xl">🧠</span>
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Newsie Quiz</h1>
            <p className="text-xs text-gray-500">User Profile</p>
          </div>
        </a>
      </header>

      {/* Profile Card */}
      <div className="max-w-2xl mx-auto">
        <div className="card mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              {/* Avatar placeholder */}
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-2xl">
                {profile.username ? profile.username[0].toUpperCase() : '?'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {profile.username ? `@${profile.username}` : `FID: ${profile.fid}`}
                </h2>
                <p className="text-gray-500 text-sm">
                  {isOwnProfile ? 'Your Profile' : 'Quiz Enthusiast'}
                </p>
              </div>
            </div>
            <button
              onClick={shareProfile}
              className="p-2 rounded-lg bg-primary-600/20 text-primary-400 hover:bg-primary-600/40 transition-colors"
            >
              📤
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="bg-dark-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-primary-400">{profile.quizzesCreated}</p>
              <p className="text-xs text-gray-500">Quizzes Created</p>
            </div>
            <div className="bg-dark-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-400">{profile.quizzesTaken}</p>
              <p className="text-xs text-gray-500">Quizzes Taken</p>
            </div>
            <div className="bg-dark-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-yellow-400">{profile.accuracy}%</p>
              <p className="text-xs text-gray-500">Accuracy</p>
            </div>
            <div className="bg-dark-200 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-orange-400">🔥 {profile.streak}</p>
              <p className="text-xs text-gray-500">Streak</p>
            </div>
          </div>

          {/* Achievement badges */}
          <div className="mt-6">
            <p className="text-sm text-gray-400 mb-3">Achievements</p>
            <div className="flex flex-wrap gap-2">
              {profile.quizzesCreated >= 1 && (
                <span className="px-3 py-1 bg-purple-900/30 text-purple-400 rounded-full text-xs">
                  ✏️ Quiz Creator
                </span>
              )}
              {profile.quizzesCreated >= 10 && (
                <span className="px-3 py-1 bg-purple-900/30 text-purple-400 rounded-full text-xs">
                  📚 Prolific Creator
                </span>
              )}
              {profile.quizzesTaken >= 10 && (
                <span className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-xs">
                  🎯 Quiz Taker
                </span>
              )}
              {profile.accuracy >= 80 && profile.quizzesTaken >= 5 && (
                <span className="px-3 py-1 bg-yellow-900/30 text-yellow-400 rounded-full text-xs">
                  🏆 DeFi Expert
                </span>
              )}
              {profile.streak >= 5 && (
                <span className="px-3 py-1 bg-orange-900/30 text-orange-400 rounded-full text-xs">
                  🔥 On Fire
                </span>
              )}
              {profile.correctAnswers >= 50 && (
                <span className="px-3 py-1 bg-blue-900/30 text-blue-400 rounded-full text-xs">
                  🧠 Big Brain
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-dark-200 rounded-xl p-1 mb-6">
          <button
            onClick={() => setActiveTab('created')}
            className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'created'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            📝 Created ({quizzes.length})
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'stats'
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            📊 Detailed Stats
          </button>
        </div>

        {/* Content */}
        {activeTab === 'created' && (
          <div className="space-y-4">
            {quizzes.length === 0 ? (
              <div className="card text-center py-12">
                <div className="text-4xl mb-4">📝</div>
                <p className="text-gray-400">No quizzes created yet</p>
                {isOwnProfile && (
                  <a href="/" className="btn-primary inline-block mt-4">
                    Create Your First Quiz
                  </a>
                )}
              </div>
            ) : (
              quizzes.map((quiz) => (
                <a
                  key={quiz.id}
                  href={`/quiz/${quiz.id}`}
                  className="card card-hover block"
                >
                  <h3 className="text-primary-400 font-semibold mb-2 line-clamp-2">
                    {quiz.question}
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {quiz.options.slice(0, 3).map((option) => (
                      <span
                        key={option.id}
                        className="text-xs px-2 py-1 rounded-full bg-dark-300 text-gray-400"
                      >
                        {COLOR_EMOJI[option.color]} {option.text.slice(0, 15)}...
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>👥 {quiz.totalVotes} votes</span>
                    {quiz.category && <span>📁 {quiz.category}</span>}
                  </div>
                </a>
              ))
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="card">
            <h3 className="text-lg font-bold text-white mb-4">Detailed Statistics</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-dark-300">
                <span className="text-gray-400">Total Correct Answers</span>
                <span className="text-white font-semibold">{profile.correctAnswers}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-dark-300">
                <span className="text-gray-400">Total Questions Answered</span>
                <span className="text-white font-semibold">{profile.totalAnswers}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-dark-300">
                <span className="text-gray-400">Accuracy Rate</span>
                <span className={`font-semibold ${
                  profile.accuracy >= 80 ? 'text-green-400' :
                  profile.accuracy >= 50 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {profile.accuracy}%
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-dark-300">
                <span className="text-gray-400">Current Streak</span>
                <span className="text-orange-400 font-semibold">🔥 {profile.streak}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-400">Quizzes Created</span>
                <span className="text-primary-400 font-semibold">{profile.quizzesCreated}</span>
              </div>
            </div>

            {/* Progress to next badge */}
            {profile.correctAnswers < 50 && (
              <div className="mt-6 p-4 bg-dark-200 rounded-xl">
                <p className="text-sm text-gray-400 mb-2">Progress to "Big Brain" badge</p>
                <div className="progress-bar">
                  <div
                    className="progress-fill bg-gradient-to-r from-primary-600 to-primary-400"
                    style={{ width: `${(profile.correctAnswers / 50) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {profile.correctAnswers}/50 correct answers
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto mt-12 text-center">
        <div className="flex justify-center gap-4 mb-4">
          <a href="/" className="text-primary-500 hover:text-primary-400 text-sm">
            ← Quizzes
          </a>
          <a href="/leaderboard" className="text-primary-500 hover:text-primary-400 text-sm">
            🏆 Leaderboard
          </a>
        </div>
        <p className="text-gray-600 text-sm">
          Powered by{' '}
          <a href="https://newsie.tech" className="text-primary-500 hover:text-primary-400">
            newsie.tech
          </a>
        </p>
      </footer>
    </div>
  );
}
