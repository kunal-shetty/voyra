"use client";

import { motion } from "framer-motion";

export interface ProgressRingProps {
  percent: number;
  size?: number;
  stroke?: number;
  /** Center label override; defaults to the percentage. */
  label?: string;
  sublabel?: string;
  className?: string;
}

/**
 * The checklist's signature element. Animated via strokeDashoffset so the
 * fill sweeps rather than jumps, which is what makes checking items off feel
 * satisfying.
 */
export function ProgressRing({
  percent,
  size = 108,
  stroke = 9,
  label,
  sublabel,
  className,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const complete = clamped >= 100;

  return (
    <div
      className={className}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped} percent packed`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-accent-500)" />
            <stop offset="55%" stopColor="var(--color-accent-400)" />
            <stop offset="100%" stopColor="var(--color-flight-400)" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={stroke}
        />

        {/* Progress */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={complete ? "var(--color-mint-500)" : "url(#ring-gradient)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        />
      </svg>

      <div
        className="pointer-events-none -mt-[calc(100%+1px)] flex flex-col items-center justify-center"
        style={{ height: size }}
      >
        <motion.span
          key={label ?? clamped}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-2xl font-bold tabular-nums text-white"
        >
          {label ?? `${clamped}%`}
        </motion.span>
        {sublabel ? (
          <span className="text-[11px] font-medium uppercase tracking-wider text-white/45">
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
