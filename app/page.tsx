'use client';

import { useState, useEffect } from 'react';
import { useFarcasterFrame, getBaseUrl, getShareText } from '@/lib/farcaster';
import { Quiz, OPTION_COLORS, COLOR_EMOJI } from '@/lib/types';

type Tab = 'create' | 'my-quizzes' | 'browse';

export default function Home() {
  const { user, fid, isLoaded, actions, error } = useFarcasterFrame();
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const [myQuizzes, setMyQuizzes] = useState<Quiz[]>([]);
  const [recentQuizzes, setRecentQuizzes] = useState<Quiz[]>([]);
  const [isLoadingQuizzes, setIsLoadingQuizzes] = useState(false);

  // Quiz creation state
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState([
    { text: '', color: OPTION_COLORS[0], isCorrect: false },
    { text: '', color: OPTION_COLORS[1], isCorrect: false },
  ]);
  const [duration, setDuration] = useState(24); // hours
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [explanation, setExplanation] = useState('');
  const [hasCorrectAnswer, setHasCorrectAnswer] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<Quiz | null>(null);

  // Load user's quizzes and recent quizzes
  useEffect(() => {
    if (fid && activeTab === 'my-quizzes') {
      loadMyQuizzes();
    }
    if (activeTab === 'browse') {
      loadRecentQuizzes();
    }
  }, [fid, activeTab]);

  const loadMyQuizzes = async () => {
    if (!fid) return;
    setIsLoadingQuizzes(true);
    try {
      const res = await fetch(`/api/quiz?fid=${fid}`);
      const data = await res.json();
      if (data.success) {
        setMyQuizzes(data.data);
      }
    } catch (err) {
      console.error('Failed to load quizzes:', err);
    }
    setIsLoadingQuizzes(false);
  };

  const loadRecentQuizzes = async () => {
    setIsLoadingQuizzes(true);
    try {
      const res = await fetch('/api/quiz?recent=true');
      const data = await res.json();
      if (data.success) {
        setRecentQuizzes(data.data);
      }
    } catch (err) {
      console.error('Failed to load recent quizzes:', err);
    }
    setIsLoadingQuizzes(false);
  };

  const addOption = () => {
    if (options.length >= 6) return;
    setOptions([
      ...options,
      { text: '', color: OPTION_COLORS[options.length], isCorrect: false },
    ]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, field: string, value: any) => {
    const newOptions = [...options];
    if (field === 'isCorrect' && value === true) {
      // Only one correct answer
      newOptions.forEach((opt, i) => {
        opt.isCorrect = i === index;
      });
    } else {
      (newOptions[index] as any)[field] = value;
    }
    setOptions(newOptions);
  };

  const createQuiz = async () => {
    if (!fid) {
      alert('Please connect your Farcaster account');
      return;
    }

    if (!question.trim()) {
      alert('Please enter a question');
      return;
    }

    if (options.some(opt => !opt.text.trim())) {
      alert('Please fill in all options');
      return;
    }

    if (hasCorrectAnswer && !options.some(opt => opt.isCorrect)) {
      alert('Please select the correct answer');
      return;
    }

    setIsCreating(true);

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          options: options.map(opt => ({
            text: opt.text,
            color: opt.color,
            isCorrect: hasCorrectAnswer ? opt.isCorrect : undefined,
          })),
          duration,
          category: category || undefined,
          difficulty,
          explanation: explanation || undefined,
          creatorFid: fid,
          creatorUsername: user?.username,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setCreateSuccess(data.data);
        // Reset form
        setQuestion('');
        setOptions([
          { text: '', color: OPTION_COLORS[0], isCorrect: false },
          { text: '', color: OPTION_COLORS[1], isCorrect: false },
        ]);
        setExplanation('');
        setCategory('');
      } else {
        alert(data.error || 'Failed to create quiz');
      }
    } catch (err) {
      console.error('Failed to create quiz:', err);
      alert('Failed to create quiz');
    }

    setIsCreating(false);
  };

  const shareQuiz = async (quiz: Quiz) => {
    const baseUrl = getBaseUrl();
    const text = getShareText(quiz.question, quiz.id, baseUrl);
    await actions.composeCast(text, [`${baseUrl}/quiz/${quiz.id}`]);
  };

  const deleteQuiz = async (quizId: string) => {
    if (!fid) return;
    if (!confirm('Are you sure you want to delete this quiz?')) return;

    try {
      const res = await fetch(`/api/quiz?id=${quizId}&fid=${fid}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setMyQuizzes(myQuizzes.filter(q => q.id !== quizId));
      }
    } catch (err) {
      console.error('Failed to delete quiz:', err);
    }
  };

  // Loading state
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading Newsie Quiz...</p>
        </div>
      </div>
    );
  }

  // Success modal
  if (createSuccess) {
    return (
      <div className="min-h-screen p-4 flex items-center justify-center">
        <div className="card max-w-md w-full text-center animate-fade-in">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-primary-400 mb-2">Quiz Created!</h2>
          <p className="text-gray-400 mb-6">{createSuccess.question}</p>
          
          <div className="space-y-3">
            <button
              onClick={() => shareQuiz(createSuccess)}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <span>📤</span> Share on Farcaster
            </button>
            
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${getBaseUrl()}/quiz/${createSuccess.id}`);
                alert('Link copied!');
              }}
              className="w-full py-3 px-6 border border-primary-600 text-primary-400 rounded-xl hover:bg-primary-900/30 transition-colors"
            >
              📋 Copy Link
            </button>
            
            <button
              onClick={() => setCreateSuccess(null)}
              className="w-full py-3 px-6 text-gray-400 hover:text-white transition-colors"
            >
              Create Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <header className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <span className="text-xl">🧠</span>
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">Newsie Quiz</h1>
              <p className="text-xs text-gray-500">DeFi Safety Quizzes</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-400">FID: {fid}</span>
              {user.username && (
                <span className="text-primary-400">@{user.username}</span>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex bg-dark-200 rounded-xl p-1">
          {[
            { id: 'create', label: 'Create', icon: '✏️' },
            { id: 'my-quizzes', label: 'My Quizzes', icon: '📋' },
            { id: 'browse', label: 'Browse', icon: '🔍' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="mr-1">{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {/* Create Tab */}
        {activeTab === 'create' && (
          <div className="card animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-1">Create New Quiz</h2>
            <p className="text-gray-500 text-sm mb-6">Create a quiz that works directly inside Farcaster casts</p>

            {/* Question */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quiz Question
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What would you like to ask?"
                className="input-field min-h-[100px] resize-none"
                maxLength={500}
              />
              <div className="text-right text-xs text-gray-500 mt-1">
                {question.length}/500
              </div>
            </div>

            {/* Has Correct Answer Toggle */}
            <div className="mb-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasCorrectAnswer}
                  onChange={(e) => setHasCorrectAnswer(e.target.checked)}
                  className="w-5 h-5 rounded bg-dark-300 border-primary-600 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-300">This quiz has a correct answer</span>
              </label>
            </div>

            {/* Options */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Options
              </label>
              <div className="space-y-3">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center gap-3">
                    {/* Color indicator */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm`}
                      style={{
                        background: `var(--option-${option.color})`,
                      }}
                    >
                      {COLOR_EMOJI[option.color]}
                    </div>

                    {/* Input */}
                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => updateOption(index, 'text', e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="input-field flex-1"
                      maxLength={100}
                    />

                    {/* Correct answer radio */}
                    {hasCorrectAnswer && (
                      <button
                        onClick={() => updateOption(index, 'isCorrect', true)}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                          option.isCorrect
                            ? 'border-green-500 bg-green-500/20 text-green-500'
                            : 'border-gray-600 hover:border-gray-400'
                        }`}
                        title="Mark as correct answer"
                      >
                        {option.isCorrect && '✓'}
                      </button>
                    )}

                    {/* Remove button */}
                    {options.length > 2 && (
                      <button
                        onClick={() => removeOption(index)}
                        className="w-8 h-8 rounded-full text-red-500 hover:bg-red-500/20 transition-colors"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {options.length < 6 && (
                <button
                  onClick={addOption}
                  className="mt-3 w-full py-3 border border-dashed border-primary-600/50 text-primary-400 rounded-xl hover:border-primary-500 hover:bg-primary-900/20 transition-all"
                >
                  + Add Option
                </button>
              )}
            </div>

            {/* Duration */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quiz Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="input-field"
              >
                <option value={1}>1 hour</option>
                <option value={6}>6 hours</option>
                <option value={12}>12 hours</option>
                <option value={24}>1 day</option>
                <option value={72}>3 days</option>
                <option value={168}>7 days</option>
              </select>
            </div>

            {/* Category & Difficulty */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category (Optional)
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select category</option>
                  <option value="impermanent-loss">Impermanent Loss</option>
                  <option value="yield-farming">Yield Farming</option>
                  <option value="security">Security & Scams</option>
                  <option value="bridges">Bridges</option>
                  <option value="stablecoins">Stablecoins</option>
                  <option value="general">General DeFi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="input-field"
                >
                  <option value="easy">⭐ Easy</option>
                  <option value="medium">⭐⭐ Medium</option>
                  <option value="hard">⭐⭐⭐ Hard</option>
                </select>
              </div>
            </div>

            {/* Explanation */}
            {hasCorrectAnswer && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Explanation (Shown after answering)
                </label>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Explain why the correct answer is right..."
                  className="input-field min-h-[80px] resize-none"
                  maxLength={500}
                />
              </div>
            )}

            {/* Create Button */}
            <button
              onClick={createQuiz}
              disabled={isCreating || !fid}
              className="btn-primary w-full"
            >
              {isCreating ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating...
                </span>
              ) : (
                <span>🚀 Create Quiz</span>
              )}
            </button>

            {!fid && (
              <p className="text-center text-yellow-500 text-sm mt-4">
                ⚠️ Connect your Farcaster account to create quizzes
              </p>
            )}
          </div>
        )}

        {/* My Quizzes Tab */}
        {activeTab === 'my-quizzes' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-1">My Quizzes</h2>
            <p className="text-gray-500 text-sm mb-6">Quizzes you've created</p>

            {isLoadingQuizzes ? (
              <div className="text-center py-12">
                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Loading quizzes...</p>
              </div>
            ) : myQuizzes.length === 0 ? (
              <div className="card text-center py-12">
                <div className="text-4xl mb-4">📝</div>
                <p className="text-gray-400 mb-4">You haven't created any quizzes yet</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="btn-primary"
                >
                  Create Your First Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myQuizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    onShare={() => shareQuiz(quiz)}
                    onDelete={() => deleteQuiz(quiz.id)}
                    showActions
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Browse Tab */}
        {activeTab === 'browse' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-1">Browse Quizzes</h2>
            <p className="text-gray-500 text-sm mb-6">Recent quizzes from the community</p>

            {isLoadingQuizzes ? (
              <div className="text-center py-12">
                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Loading quizzes...</p>
              </div>
            ) : recentQuizzes.length === 0 ? (
              <div className="card text-center py-12">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-gray-400">No quizzes found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentQuizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    onShare={() => shareQuiz(quiz)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-2xl mx-auto mt-12 text-center">
        <p className="text-gray-600 text-sm">
          Powered by{' '}
          <a
            href="https://newsie.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-500 hover:text-primary-400"
          >
            newsie.tech
          </a>
          {' '}• DeFi Safety Intelligence
        </p>
      </footer>
    </div>
  );
}

// Quiz Card Component
function QuizCard({
  quiz,
  onShare,
  onDelete,
  showActions = false,
}: {
  quiz: Quiz;
  onShare: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}) {
  const isExpired = new Date(quiz.expiresAt) < new Date();

  return (
    <div className="card card-hover">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-primary-400 font-semibold mb-2 line-clamp-2">
            {quiz.question}
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {quiz.options.slice(0, 4).map((option) => (
              <span
                key={option.id}
                className="text-xs px-2 py-1 rounded-full bg-dark-300 text-gray-400"
              >
                {COLOR_EMOJI[option.color]} {option.text.length > 20 ? option.text.slice(0, 20) + '...' : option.text}
              </span>
            ))}
            {quiz.options.length > 4 && (
              <span className="text-xs px-2 py-1 rounded-full bg-dark-300 text-gray-400">
                +{quiz.options.length - 4} more
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>👥 {quiz.totalVotes} votes</span>
            {quiz.category && <span>📁 {quiz.category}</span>}
            {quiz.difficulty && (
              <span>
                {'⭐'.repeat(quiz.difficulty === 'easy' ? 1 : quiz.difficulty === 'medium' ? 2 : 3)}
              </span>
            )}
            {isExpired ? (
              <span className="text-red-400">⏰ Expired</span>
            ) : (
              <span className="text-green-400">🟢 Active</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onShare}
            className="p-2 rounded-lg bg-primary-600/20 text-primary-400 hover:bg-primary-600/40 transition-colors"
            title="Share"
          >
            📤
          </button>
          {showActions && onDelete && (
            <button
              onClick={onDelete}
              className="p-2 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/40 transition-colors"
              title="Delete"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
