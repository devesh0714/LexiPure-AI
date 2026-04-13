import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Sparkles, ShieldCheck } from 'lucide-react';
import HighlightedText from './HighlightedText.jsx';
import HumanizedOutput from './HumanizedOutput.jsx';

function scoreTone(score = 0) {
  if (score >= 70) {
    return 'text-rose-700';
  }

  if (score >= 35) {
    return 'text-fuchsia-700';
  }

  return 'text-emerald-700';
}

export default function ResultDisplay({ analysis, humanized }) {
  const score = analysis?.plagiarism?.similarityPercentage || 0;
  const sources = analysis?.plagiarism?.sources || [];
  const duplicatedSentences = analysis?.plagiarism?.duplicatedSentences || [];
  const insights = analysis?.insights;

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <motion.div
        className="glass-panel rounded-lg p-4 sm:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-fuchsia-700">Plagiarism Score</p>
            <h2 className={`mt-2 text-5xl font-black ${scoreTone(score)}`}>{score}%</h2>
          </div>
          <div className="rounded-lg bg-white/72 p-3 text-fuchsia-700">
            {score >= 35 ? <AlertTriangle size={25} /> : <ShieldCheck size={25} />}
          </div>
        </div>
        <p className="mb-4 rounded-lg border border-white/80 bg-white/60 px-4 py-3 text-sm font-semibold text-fuchsia-950">
          Risk level: {analysis?.plagiarism?.riskLevel || 'Not checked'}
        </p>
        <HighlightedText text={analysis?.text || ''} duplicatedSentences={duplicatedSentences} />

        <div className="mt-4 space-y-2">
          {sources.slice(0, 3).map((source) => (
            <div key={source.id} className="rounded-lg border border-fuchsia-100 bg-white/64 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-bold text-fuchsia-950">{source.title}</p>
                <span className="shrink-0 text-sm font-extrabold text-fuchsia-700">{source.score}%</span>
              </div>
              <p className="mt-1 text-xs text-fuchsia-900/70">
                Cosine {source.cosine}% {' | '} Jaccard {source.jaccard}%
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-lg p-4 sm:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-fuchsia-700">Humanized Output</p>
            <h2 className="mt-1 text-2xl font-extrabold text-fuchsia-950">Natural rewrite</h2>
          </div>
          <Sparkles className="text-fuchsia-600" size={25} />
        </div>
        <HumanizedOutput result={humanized} />
      </motion.div>

      <AnimatePresence>
        {insights ? (
          <motion.div
            className="glass-panel rounded-lg p-4 sm:col-span-2 sm:p-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-fuchsia-700">AI Insights</p>
            <h2 className="mt-2 text-2xl font-extrabold text-fuchsia-950">
              {insights.aiGeneratedLikelihood}% AI-writing signal
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-fuchsia-100 bg-white/64 p-4">
                <h3 className="font-extrabold text-fuchsia-950">This text appears AI-generated because...</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-fuchsia-950">
                  {insights.reasons?.map((reason) => <li key={reason}>{reason}</li>)}
                </ul>
              </div>
              <div className="rounded-lg border border-fuchsia-100 bg-white/64 p-4">
                <h3 className="font-extrabold text-fuchsia-950">Improvement suggestions</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-fuchsia-950">
                  {insights.suggestions?.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
