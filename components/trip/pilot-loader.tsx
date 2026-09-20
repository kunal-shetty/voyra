"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PilotMark } from "@/components/common/pilot-mark";

const STAGES = [
  "Reading your trip details…",
  "Checking the weather there…",
  "Deciding what you actually need…",
  "Cutting what you don't…",
  "Sizing quantities to your dates…",
  "Finishing your list…",
];

/**
 * Full-screen generation state.
 *
 * Perceived speed matters more than raw speed here: a bar that moves and
 * narrates what's happening makes a 4-second wait feel intentional rather than
 * broken. The stages advance on a timer and are illustrative, not literal.
 */
export function PilotLoader({ destination }: { destination: string }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStage((s) => Math.min(s + 1, STAGES.length - 1));
    }, 850);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink-1000/92 px-8 backdrop-blur-xl"
    >
      <div className="relative">
        {/* Pulsing halo behind the mark */}
        <span className="absolute inset-0 animate-pulse-ring rounded-3xl bg-accent-500/40 blur-2xl" />
        <PilotMark size={72} className="relative animate-float" />
      </div>

      <h2 className="mt-8 text-center text-lg font-semibold text-white">
        Building your list for {destination || "your trip"}
      </h2>

      <div className="mt-6 h-6">
        <AnimatePresence mode="wait">
          <motion.p
            key={stage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="text-center text-sm text-white/55"
          >
            {STAGES[stage]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Indeterminate progress */}
      <div className="mt-7 h-1 w-56 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full w-1/3 rounded-full bg-gradient-to-r from-accent-500 to-flight-400"
          animate={{ x: ["-100%", "300%"] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}
