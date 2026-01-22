'use client';

import { useState, useEffect } from 'react';
import { useFarcasterFrame, getBaseUrl, getShareText } from '@/lib/farcaster';
import { Quiz, COLOR_EMOJI } from '@/lib/types';

interface QuizVoterProps {
  quizId: string;
}

export default function QuizVoter({ quizId }: QuizVoterProps) {
  const { user, fid, isLoaded, actions } = useFarcasterFrame();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteResult, setVoteResult] = useState<{
    isCorrect?: boolean;
    explanation?: string;
  } | null>(null);
  const [showResults, setShowResults] = useState(false);

  // Load quiz
  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  // Check if user has already voted
  useEffect(() => {
    if (quiz && fid) {
      setHasVoted(quiz.voters.includes(fid));
      if (quiz.voters.includes(fid)) {
        setShowResults(true);
      }
    }
  }, [quiz, fid]);

  const loadQuiz = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/quiz?id=${quizId}`);
      const data = await res.json();
      
      if (data.success) {
        setQuiz(data.data);
      } else {
        setError(data.error || 'Quiz not found');
      }
    } catch (err) {
      console.error('Failed to load quiz:', err);
      setError('Failed to load quiz');
    }
    setIsLoading(false);
  };

  const submitVote = async () => {
    if (!selectedOption || !fid || !quiz) return;

    setIsVoting(true);

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId,
          optionId: selectedOption,
          voterFid: fid,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setQuiz(data.data.quiz);
        setHasVoted(true);
        setShowResults(true);
        setVoteResult({
          isCorrect: data.data.isCorrect,
          explanation: quiz.explanation,
        });
      } else {
        alert(data.error || 'Failed to submit vote');
      }
    } catch (err) {
      console.error('Failed to submit vote:', err);
      alert('Failed to submit vote');
    }

    setIsVoting(false);
  };

  const shareQuiz = async () => {
    if (!quiz) return;
    const baseUrl = getBaseUrl();
    const text = getShareText(quiz.question, quiz.id, baseUrl);
    await actions.composeCast(text, [`${baseUrl}/quiz/${quiz.id}`]);
  };

  // Loading state
  if (isLoading || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="text-4xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-white mb-2">Quiz Not Found</h2>
          <p className="text-gray-400 mb-6">{error || 'This quiz may have been deleted or expired.'}</p>
          <a href="/" className="btn-primary inline-block">
            Browse Quizzes
          </a>
        </div>
      </div>
    );
  }

  const isExpired = new Date(quiz.expiresAt) < new Date();
  const totalVotes = quiz.totalVotes;

  // Calculate results
  const results = quiz.options.map(option => ({
    ...option,
    votes: quiz.votes[option.id] || 0,
    percentage: totalVotes > 0 ? Math.round((quiz.votes[option.id] || 0) / totalVotes * 100) : 0,
  }));

  const winner = results.reduce((max, opt) => opt.votes > max.votes ? opt : max, results[0]);

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <header className="max-w-lg mx-auto mb-6">
        <div className="flex items-center gap-3">
          <a href="/" className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <span className="text-xl">🧠</span>
          </a>
          <div>
            <h1 className="font-display text-xl font-bold text-white">Newsie Quiz</h1>
            <p className="text-xs text-gray-500">DeFi Safety Quiz</p>
          </div>
        </div>
      </header>

      {/* Quiz Card */}
      <div className="max-w-lg mx-auto">
        <div className="card animate-fade-in">
          {/* Quiz metadata */}
          <div className="flex items-center gap-2 mb-4 text-xs">
            {quiz.category && (
              <span className="px-2 py-1 bg-primary-900/50 text-primary-400 rounded-full">
                📁 {quiz.category.replace('-', ' ')}
              </span>
            )}
            {quiz.difficulty && (
              <span className="px-2 py-1 bg-dark-300 text-gray-400 rounded-full">
                {'⭐'.repeat(quiz.difficulty === 'easy' ? 1 : quiz.difficulty === 'medium' ? 2 : 3)}{' '}
                {quiz.difficulty}
              </span>
            )}
            {isExpired ? (
              <span className="px-2 py-1 bg-red-900/30 text-red-400 rounded-full">
                ⏰ Expired
              </span>
            ) : (
              <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded-full">
                🟢 Active
              </span>
            )}
          </div>

          {/* Question */}
          <h2 className="text-xl font-bold text-primary-400 mb-6 leading-relaxed">
            {quiz.question}
          </h2>

          {/* Options */}
          <div className="space-y-3 mb-6">
            {quiz.options.map((option, index) => {
              const result = results.find(r => r.id === option.id);
              const isSelected = selectedOption === option.id;
              const isCorrect = quiz.correctOptionId === option.id;
              const showCorrectness = showResults && quiz.correctOptionId;

              return (
                <button
                  key={option.id}
                  onClick={() => !hasVoted && !isExpired && setSelectedOption(option.id)}
                  disabled={hasVoted || isExpired}
                  className={`w-full p-4 rounded-xl border-2 transition-all relative overflow-hidden ${
                    hasVoted || showResults
                      ? showCorrectness && isCorrect
                        ? 'border-green-500 bg-green-500/10'
                        : showCorrectness && isSelected && !isCorrect
                        ? 'border-red-500 bg-red-500/10'
                        : 'border-dark-300 bg-dark-200'
                      : isSelected
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-dark-300 bg-dark-200 hover:border-primary-600/50'
                  }`}
                >
                  {/* Progress bar (shown in results) */}
                  {showResults && (
                    <div
                      className={`absolute inset-0 opacity-20 ${
                        showCorrectness && isCorrect
                          ? 'bg-green-500'
                          : showCorrectness && isSelected && !isCorrect
                          ? 'bg-red-500'
                          : 'bg-primary-500'
                      }`}
                      style={{ width: `${result?.percentage || 0}%` }}
                    />
                  )}

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{COLOR_EMOJI[option.color]}</span>
                      <span className="text-white font-medium text-left">
                        {option.text}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {showResults && (
                        <span className="text-sm text-gray-400">
                          {result?.percentage}% ({result?.votes})
                        </span>
                      )}
                      {showCorrectness && isCorrect && (
                        <span className="text-green-500">✓</span>
                      )}
                      {showCorrectness && isSelected && !isCorrect && (
                        <span className="text-red-500">✗</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Vote result message */}
          {voteResult && quiz.correctOptionId && (
            <div
              className={`p-4 rounded-xl mb-6 ${
                voteResult.isCorrect
                  ? 'bg-green-500/20 border border-green-500/50'
                  : 'bg-red-500/20 border border-red-500/50'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{voteResult.isCorrect ? '🎉' : '😅'}</span>
                <span className={`font-bold ${voteResult.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {voteResult.isCorrect ? 'Correct!' : 'Not quite!'}
                </span>
              </div>
              {voteResult.explanation && (
                <p className="text-gray-300 text-sm">{voteResult.explanation}</p>
              )}
            </div>
          )}

          {/* Actions */}
          {!hasVoted && !isExpired && (
            <button
              onClick={submitVote}
              disabled={!selectedOption || isVoting || !fid}
              className="btn-primary w-full mb-4"
            >
              {isVoting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </span>
              ) : (
                'Submit Vote'
              )}
            </button>
          )}

          {!fid && !hasVoted && (
            <p className="text-center text-yellow-500 text-sm mb-4">
              ⚠️ Connect Farcaster to vote
            </p>
          )}

          {hasVoted && !showResults && (
            <button
              onClick={() => setShowResults(true)}
              className="w-full py-3 border border-primary-600 text-primary-400 rounded-xl hover:bg-primary-900/30 transition-colors mb-4"
            >
              👀 View Results
            </button>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-dark-300">
            <span>👥 {totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
            {quiz.creatorUsername && (
              <span>by @{quiz.creatorUsername}</span>
            )}
          </div>
        </div>

        {/* Share button */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={shareQuiz}
            className="flex-1 py-3 px-6 bg-primary-600/20 text-primary-400 rounded-xl hover:bg-primary-600/30 transition-colors flex items-center justify-center gap-2"
          >
            📤 Share Quiz
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${getBaseUrl()}/quiz/${quiz.id}`);
              alert('Link copied!');
            }}
            className="py-3 px-6 bg-dark-200 text-gray-400 rounded-xl hover:bg-dark-300 transition-colors"
          >
            📋
          </button>
        </div>

        {/* Winner badge (for polls, shown when expired) */}
        {isExpired && !quiz.correctOptionId && totalVotes > 0 && (
          <div className="mt-6 card bg-gradient-to-br from-yellow-900/20 to-yellow-600/10 border-yellow-600/30">
            <div className="text-center">
              <span className="text-3xl">🏆</span>
              <p className="text-yellow-400 font-bold mt-2">Winner</p>
              <p className="text-white text-lg">
                {COLOR_EMOJI[winner.color]} {winner.text}
              </p>
              <p className="text-gray-400 text-sm mt-1">
                {winner.votes} votes ({results.find(r => r.id === winner.id)?.percentage}%)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="max-w-lg mx-auto mt-12 text-center">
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
        </p>
      </footer>
    </div>
  );
}
