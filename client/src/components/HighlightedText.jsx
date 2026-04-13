import { motion } from 'framer-motion';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function HighlightedText({ text = '', duplicatedSentences = [] }) {
  if (!text) {
    return <p className="text-sm text-fuchsia-900/70">Run a plagiarism check to see duplicated passages.</p>;
  }

  const matches = duplicatedSentences.map((item) => item.sentence).filter(Boolean);
  const pattern = matches.length ? new RegExp(`(${matches.map(escapeRegExp).join('|')})`, 'gi') : null;
  const parts = pattern ? text.split(pattern).filter(Boolean) : [text];

  return (
    <div className="max-h-[420px] overflow-auto rounded-lg border border-fuchsia-100 bg-white/78 p-4 text-sm leading-7 text-fuchsia-950">
      {parts.map((part, index) => {
        const match = duplicatedSentences.find((item) => item.sentence.toLowerCase() === part.toLowerCase());

        if (!match) {
          return <span key={`${part}-${index}`}>{part}</span>;
        }

        return (
          <motion.mark
            key={`${part}-${index}`}
            className="rounded bg-pink-200 px-1 py-0.5 text-fuchsia-950"
            title={`${match.similarity}% similar to ${match.sourceTitle}`}
            initial={{ backgroundColor: '#fce7f3' }}
            animate={{ backgroundColor: '#f9a8d4' }}
            transition={{ duration: 0.45 }}
          >
            {part}
          </motion.mark>
        );
      })}
    </div>
  );
}
