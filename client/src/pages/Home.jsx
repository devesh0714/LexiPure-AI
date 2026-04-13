import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { History, WandSparkles } from 'lucide-react';
import { analyzeText, fetchHistory, humanizeText } from '../api/client.js';
import Loader from '../components/Loader.jsx';
import ResultDisplay from '../components/ResultDisplay.jsx';
import TextInput from '../components/TextInput.jsx';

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
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isHumanizing, setIsHumanizing] = useState(false);

  const stats = useMemo(() => calculateLocalStats(text), [text]);

  useEffect(() => {
    fetchHistory()
      .then((data) => setHistory(data.history || []))
      .catch(() => setHistory([]));
  }, []);

  async function handleAnalyze() {
    setError('');
    setIsAnalyzing(true);

    try {
      const result = await analyzeText(text, file);
      setAnalysis(result);
      setHistory((current) => [result.historyEntry, ...current.filter((item) => item.id !== result.historyEntry.id)].slice(0, 8));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleHumanize() {
    setError('');
    setIsHumanizing(true);

    try {
      const result = await humanizeText(text, file);
      setHumanized(result);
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
              Check originality against a local reference dataset, highlight matching passages, and rewrite robotic text with Ollama.
            </p>
          </div>

          <div className="rounded-lg border border-white/80 bg-white/64 px-4 py-3 text-sm text-fuchsia-950 shadow-sm">
            <p className="font-extrabold">Ollama model</p>
            <p className="mt-1 text-fuchsia-800">Default: llama3.1 at localhost:11434</p>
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

            {(isAnalyzing || isHumanizing) && <Loader label={isAnalyzing ? 'Checking for copied passages' : 'Rewriting with Ollama'} />}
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
          </div>
        </div>
      </div>
    </main>
  );
}
