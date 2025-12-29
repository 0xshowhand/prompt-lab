"use client";

import { motion } from "framer-motion";

interface DimensionBarProps {
  label: string;
  value: number;
  description: string;
  delay?: number;
}

export function DimensionBar({ label, value, description, delay = 0 }: DimensionBarProps) {
  const getBarGradient = () => {
    if (value >= 80) return "from-green-500 to-emerald-400";
    if (value >= 60) return "from-blue-500 to-cyan-400";
    if (value >= 40) return "from-orange-500 to-amber-400";
    return "from-red-500 to-rose-400";
  };

  const getValueColor = () => {
    if (value >= 80) return "text-green-400";
    if (value >= 60) return "text-blue-400";
    if (value >= 40) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="group"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-300 font-medium">{label}</span>
          <span className="text-xs text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity">
            {description}
          </span>
        </div>
        <motion.span
          className={`text-sm font-semibold tabular-nums ${getValueColor()}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.3 }}
        >
          {value}
        </motion.span>
      </div>

      <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
        {/* 进度条 */}
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${getBarGradient()}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ delay: delay + 0.2, duration: 0.8, ease: "easeOut" }}
        />

        {/* 光泽效果 */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ delay: delay + 1, duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
}
