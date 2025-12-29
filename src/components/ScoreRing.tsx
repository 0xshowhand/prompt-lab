"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface ScoreRingProps {
  score: number;
}

export function ScoreRing({ score }: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const startTime = Date.now();
    const startValue = 0;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(startValue + (score - startValue) * eased));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [score]);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const getGradientColors = () => {
    if (score >= 80) return { start: "#22c55e", end: "#4ade80", glow: "rgba(34, 197, 94, 0.3)" };
    if (score >= 60) return { start: "#4285f4", end: "#60a5fa", glow: "rgba(66, 133, 244, 0.3)" };
    if (score >= 40) return { start: "#f97316", end: "#fb923c", glow: "rgba(249, 115, 22, 0.3)" };
    return { start: "#ef4444", end: "#f87171", glow: "rgba(239, 68, 68, 0.3)" };
  };

  const colors = getGradientColors();

  return (
    <div className="relative w-36 h-36">
      {/* 外发光 */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.start} />
            <stop offset="100%" stopColor={colors.end} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 背景圆 */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* 刻度线 */}
        {[...Array(12)].map((_, i) => (
          <line
            key={i}
            x1="50"
            y1="10"
            x2="50"
            y2="14"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="1"
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}

        {/* 进度圆 */}
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="url(#scoreGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          filter="url(#glow)"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>

      {/* 中心数字 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <motion.span
            className="text-4xl font-semibold"
            style={{ color: colors.start }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-sm text-zinc-600 font-medium ml-0.5">/100</span>
        </div>
      </div>
    </div>
  );
}
