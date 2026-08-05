import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, History, Trophy, WandSparkles } from 'lucide-react';
import { analyzeText, fetchHistory, humanizeText } from '../api/client.js';
import Loader from '../components/Loader.jsx';
import ResultDisplay from '../components/ResultDisplay.jsx';
import TextInput from '../components/TextInput.jsx';

const REWARD_STORAGE_KEY = 'lexipure-reward-profile';
const ACTION_REWARDS = {
  analyze: 10,
  humanize: 15
};

function createRewardId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadRewardProfile() {
  try {
    const storedProfile = localStorage.getItem(REWARD_STORAGE_KEY);
    const parsedProfile = storedProfile ? JSON.parse(storedProfile) : null;

    return {
      totalPoints: Number(parsedProfile?.totalPoints) || 0,
      events: Array.isArray(parsedProfile?.events) ? parsedProfile.events : []
    };
  } catch {
    return {
      totalPoints: 0,
      events: []
    };
  }
}

function saveRewardProfile(profile) {
  try {
    localStorage.setItem(REWARD_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // The reward profile is a UI convenience, so storage failures should not block the workflow.
  }
}

function calculateLocalStats(text) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const sentences = text.match(/[^.!?]+[.!?]*/g)?.filter(Boolean) || [];
  const uniqueWords = new Set(words.map((word) => word.toLowerCase().replace(/[^\w']/g, ''))).size;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    characterCount: text.length,
    lexicalDiversity: words.length ? Number(((uniqueWords / words.length) * 100).toFixed(1)) : 0
  };
}

export default function Home() {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [humanized, setHumanized] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [lastReward, setLastReward] = useState(null);
  const [rewardProfile, setRewardProfile] = useState(loadRewardProfile);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isHumanizing, setIsHumanizing] = useState(false);

  const stats = useMemo(() => calculateLocalStats(text), [text]);

  useEffect(() => {
    fetchHistory()
      .then((data) => setHistory(data.history || []))
      .catch(() => setHistory([]));
  }, []);

  function awardPoints(action, label, awardedPoints) {
    const points = awardedPoints ?? ACTION_REWARDS[action];
    const rewardEvent = {
      id: createRewardId(),
      action,
      label,
      points,
      createdAt: new Date().toISOString()
    };

    setRewardProfile((currentProfile) => {
      const nextProfile = {
        totalPoints: currentProfile.totalPoints + points,
        events: [rewardEvent, ...currentProfile.events].slice(0, 12)
      };

      saveRewardProfile(nextProfile);
      return nextProfile;
    });
    setLastReward(rewardEvent);
  }

  async function handleAnalyze() {
    setError('');
    setLastReward(null);
    setIsAnalyzing(true);

    try {
      const result = await analyzeText(text, file);
      setAnalysis(result);
      awardPoints('analyze', 'Originality check complete', result.reward?.points);

      if (result.historyEntry) {
        setHistory((current) =>
          [result.historyEntry, ...current.filter((item) => item.id !== result.historyEntry.id)].slice(0, 8)
        );
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleHumanize() {
    setError('');
    setLastReward(null);
    setIsHumanizing(true);

    try {
      const result = await humanizeText(text, file);
      setHumanized(result);
      awardPoints('humanize', 'Humanized rewrite complete', result.reward?.points);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsHumanizing(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.header
          className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-lg bg-white/70 px-3 py-2 text-sm font-bold uppercase tracking-[0.18em] text-fuchsia-700 shadow-sm">
              <WandSparkles size={16} />
              AI Writing Studio
            </p>
            <h1 className="mt-4 text-4xl font-black leading-tight text-fuchsia-950 sm:text-5xl lg:text-6xl">
              Plagiarism checker and humanizer
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-fuchsia-950/78">
              Check originality, highlight matching passages, and rewrite robotic text with the AI rewrite engine.
            </p>
          </div>

          <div className="w-full rounded-lg border border-emerald-100 bg-white/72 px-4 py-3 text-sm text-fuchsia-950 shadow-sm sm:w-auto sm:min-w-64">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Trophy size={20} />
              </span>
              <div>
                <p className="font-extrabold">Reward points</p>
                <p className="mt-1 text-2xl font-black text-emerald-700">{rewardProfile.totalPoints}</p>
              </div>
            </div>
            <p className="mt-2 text-fuchsia-800">Earn points every time a request completes.</p>
          </div>
        </motion.header>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="space-y-5">
            <TextInput
              text={text}
              onTextChange={setText}
              file={file}
              onFileChange={setFile}
              stats={stats}
              onAnalyze={handleAnalyze}
              onHumanize={handleHumanize}
              isAnalyzing={isAnalyzing}
              isHumanizing={isHumanizing}
            />

            <AnimatePresence>
              {lastReward ? (
                <motion.div
                  className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <CheckCircle2 size={18} className="shrink-0 text-emerald-700" />
                  <span>
                    {lastReward.label}. +{lastReward.points} points added.
                  </span>
                </motion.div>
              ) : null}

              {error ? (
                <motion.div
                  className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  {error}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {(isAnalyzing || isHumanizing) && (
              <Loader label={isAnalyzing ? 'Checking for copied passages' : 'Rewriting with the AI engine'} />
            )}
          </div>

          <div className="space-y-5">
            <ResultDisplay analysis={analysis} humanized={humanized} />

            <motion.section
              className="glass-panel rounded-lg p-4 sm:p-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
            >
              <div className="mb-4 flex items-center gap-2 text-fuchsia-950">
                <History size={20} className="text-fuchsia-600" />
                <h2 className="text-xl font-extrabold">Recent checks</h2>
              </div>
              <div className="space-y-3">
                {history.length ? (
                  history.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="w-full rounded-lg border border-fuchsia-100 bg-white/62 p-3 text-left transition hover:border-fuchsia-300 hover:bg-white/82"
                      onClick={() => setText(item.textPreview)}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-bold text-fuchsia-950">{item.textPreview}</p>
                        <span className="shrink-0 text-sm font-extrabold text-fuchsia-700">{item.similarityPercentage}%</span>
                      </div>
                      <p className="mt-1 text-xs text-fuchsia-900/65">
                        {item.wordCount} words {' | '} {item.riskLevel} risk
                      </p>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-fuchsia-900/70">Your latest checks will appear here.</p>
                )}
              </div>
            </motion.section>

            <motion.section
              className="glass-panel rounded-lg p-4 sm:p-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
            >
              <div className="mb-4 flex items-center gap-2 text-fuchsia-950">
                <Award size={20} className="text-emerald-600" />
                <h2 className="text-xl font-extrabold">Recent rewards</h2>
              </div>
              <div className="space-y-3">
                {rewardProfile.events.length ? (
                  rewardProfile.events.slice(0, 5).map((event) => (
                    <div key={event.id} className="rounded-lg border border-emerald-100 bg-white/66 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-fuchsia-950">{event.label}</p>
                        <span className="shrink-0 text-sm font-extrabold text-emerald-700">+{event.points}</span>
                      </div>
                      <p className="mt-1 text-xs text-fuchsia-900/65">
                        {new Date(event.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-fuchsia-900/70">Complete a check or rewrite to start earning points.</p>
                )}
              </div>
            </motion.section>
          </div>
        </div>
      </div>
    </main>
  );
}
