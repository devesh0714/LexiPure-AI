import { motion } from 'framer-motion';
import { FileText, Upload, X } from 'lucide-react';

export default function TextInput({
  text,
  onTextChange,
  file,
  onFileChange,
  stats,
  onAnalyze,
  onHumanize,
  isAnalyzing,
  isHumanizing
}) {
  return (
    <motion.section
      className="glass-panel rounded-lg p-4 sm:p-6"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-fuchsia-700">Original Text</p>
          <h2 className="mt-1 text-2xl font-extrabold text-fuchsia-950">Paste or upload your draft</h2>
          <p className="mt-1 text-sm text-fuchsia-900/70">Earn points when a check or rewrite finishes successfully.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-fuchsia-200 bg-white/80 px-4 py-2 text-sm font-bold text-fuchsia-900 transition hover:border-fuchsia-400 hover:bg-white">
          <Upload size={17} />
          Upload TXT/PDF
          <input
            type="file"
            accept=".txt,.pdf,text/plain,application/pdf"
            className="sr-only"
            onChange={(event) => onFileChange(event.target.files?.[0] || null)}
          />
        </label>
      </div>

      {file ? (
        <motion.div
          className="mb-4 flex items-center justify-between rounded-lg border border-fuchsia-200 bg-fuchsia-50/80 px-4 py-3 text-sm text-fuchsia-950"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="flex min-w-0 items-center gap-2">
            <FileText size={17} className="shrink-0 text-fuchsia-600" />
            <span className="truncate">{file.name}</span>
          </span>
          <button
            type="button"
            className="rounded-lg p-1 text-fuchsia-700 transition hover:bg-white"
            onClick={() => onFileChange(null)}
            aria-label="Remove file"
          >
            <X size={17} />
          </button>
        </motion.div>
      ) : null}

      <textarea
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="Paste your essay, article, assignment, or generated draft here..."
        className="min-h-[340px] w-full resize-y rounded-lg border border-fuchsia-100 bg-white/82 p-4 text-base leading-7 text-fuchsia-950 outline-none transition placeholder:text-fuchsia-300 focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-200"
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        {[
          ['Words', stats.wordCount],
          ['Sentences', stats.sentenceCount],
          ['Characters', stats.characterCount],
          ['Lexical variety', `${stats.lexicalDiversity}%`]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-white/80 bg-white/62 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-fuchsia-600">{label}</p>
            <p className="mt-1 text-xl font-extrabold text-fuchsia-950">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <motion.button
          type="button"
          className="gradient-button rounded-lg px-5 py-3 text-sm font-extrabold text-white shadow-glow transition disabled:cursor-not-allowed disabled:opacity-60"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAnalyze}
          disabled={isAnalyzing || isHumanizing || (!text.trim() && !file)}
        >
          {isAnalyzing ? 'Checking originality...' : 'Check Plagiarism +10'}
        </motion.button>
        <motion.button
          type="button"
          className="rounded-lg border border-fuchsia-200 bg-white/85 px-5 py-3 text-sm font-extrabold text-fuchsia-950 transition hover:border-fuchsia-400 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onHumanize}
          disabled={isAnalyzing || isHumanizing || (!text.trim() && !file)}
        >
          {isHumanizing ? 'Humanizing...' : 'Humanize Text +15'}
        </motion.button>
      </div>
    </motion.section>
  );
}
