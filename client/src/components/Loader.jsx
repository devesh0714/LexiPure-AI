import { motion } from 'framer-motion';

export default function Loader({ label = 'Processing with AI' }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/70 px-4 py-3 text-sm font-semibold text-fuchsia-950 shadow-sm">
      <div className="flex gap-1">
        {[0, 1, 2].map((item) => (
          <motion.span
            key={item}
            className="h-2.5 w-2.5 rounded-full bg-fuchsia-500"
            animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              delay: item * 0.12
            }}
          />
        ))}
      </div>
      {label}
    </div>
  );
}
