import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clipboard, Check } from 'lucide-react';

export default function HumanizedOutput({ result }) {
  const [copied, setCopied] = useState(false);

  if (!result?.rewrittenText) {
    return (
      <p className="rounded-lg border border-fuchsia-100 bg-white/62 p-4 text-sm text-fuchsia-900/70">
        Use the humanizer to rewrite the draft in a more natural voice.
      </p>
    );
  }

  async function copyText() {
    await navigator.clipboard.writeText(result.rewrittenText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-fuchsia-800">
          AI engine: {result.provider}
          {result.usedFallback ? ' fallback' : ''}
        </p>
        <motion.button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-fuchsia-200 bg-white/80 px-3 py-2 text-sm font-bold text-fuchsia-950 transition hover:bg-white"
          whileTap={{ scale: 0.97 }}
          onClick={copyText}
        >
          {copied ? <Check size={16} /> : <Clipboard size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </motion.button>
      </div>
      {result.warning ? (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{result.warning}</p>
      ) : null}
      <div className="rounded-lg border border-fuchsia-100 bg-white/78 p-4 text-sm leading-7 text-fuchsia-950">
        {result.rewrittenText}
      </div>
    </div>
  );
}
