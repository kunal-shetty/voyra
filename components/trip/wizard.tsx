"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PilotLoader } from "./pilot-loader";
import { DestinationStep } from "./steps/destination-step";
import { DatesStep } from "./steps/dates-step";
import { TravelersStep } from "./steps/travelers-step";
import { LuggageStep } from "./steps/luggage-step";
import { StyleStep } from "./steps/style-step";
import { ReviewStep } from "./steps/review-step";
import { useStore } from "@/lib/store";
import { tripLength } from "@/lib/utils";

const STEPS = [
  { id: "destination", question: "Where are you going?" },
  { id: "dates", question: "When are you travelling?" },
  { id: "travelers", question: "Who's coming along?" },
  { id: "luggage", question: "What are you packing into?" },
  { id: "style", question: "What kind of trip is it?" },
  { id: "review", question: "Ready to build your list?" },
] as const;

const LAST_STEP = STEPS.length - 1;

export function Wizard() {
  const router = useRouter();

  const draft = useStore((s) => s.draft);
  const updateDraft = useStore((s) => s.updateDraft);
  const resetDraft = useStore((s) => s.resetDraft);
  const generate = useStore((s) => s.generate);

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = STEPS[index];

  /** Gate each step so the user can't advance into an unanswerable state. */
  const canContinue = useMemo(() => {
    switch (step.id) {
      case "destination":
        return draft.destination.trim().length > 0;
      case "dates":
        return tripLength(draft.startDate, draft.endDate) >= 1;
      case "travelers":
        return draft.travelers.adults + draft.travelers.kids + draft.travelers.babies > 0;
      default:
        return true;
    }
  }, [step.id, draft]);

  const goTo = useCallback((next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex(Math.max(0, Math.min(LAST_STEP, next)));
    setError(null);
  }, [index]);

  const next = useCallback(() => {
    if (index < LAST_STEP) goTo(index + 1);
  }, [index, goTo]);

  const back = useCallback(() => {
    if (index === 0) {
      router.push("/");
      return;
    }
    goTo(index - 1);
  }, [index, goTo, router]);

  const runGeneration = useCallback(async () => {
    setGenerating(true);
    setError(null);
    try {
      const trip = await generate();
      router.push(`/checklist/${trip.id}`);
    } catch (err) {
      setGenerating(false);
      setError(
        err instanceof Error ? err.message : "Couldn't build your list. Try again.",
      );
    }
  }, [generate, router]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-8 pt-safe">
      <AnimatePresence>
        {generating ? <PilotLoader destination={draft.destination} /> : null}
      </AnimatePresence>

      {/* Header: back, progress, step counter */}
      <header className="flex items-center gap-3 py-3">
        <button
          type="button"
          onClick={back}
          aria-label="Go back"
          className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
        >
          <ArrowLeft size={17} />
        </button>

        <div className="flex flex-1 gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={false}
                animate={{ width: i <= index ? "100%" : "0%" }}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
                className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-400"
              />
            </div>
          ))}
        </div>

        <span className="w-9 shrink-0 text-right text-xs font-medium tabular-nums text-white/40">
          {index + 1}/{STEPS.length}
        </span>
      </header>

      {/* Question + step body */}
      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -36 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full flex-col pt-5"
          >
            <h1 className="mb-6 text-[1.75rem] font-bold leading-tight tracking-tight text-white">
              {step.question}
            </h1>

            <div className="flex-1">
              {step.id === "destination" ? (
                <DestinationStep draft={draft} update={updateDraft} onEnter={next} />
              ) : null}
              {step.id === "dates" ? (
                <DatesStep draft={draft} update={updateDraft} />
              ) : null}
              {step.id === "travelers" ? (
                <TravelersStep draft={draft} update={updateDraft} />
              ) : null}
              {step.id === "luggage" ? (
                <LuggageStep draft={draft} update={updateDraft} />
              ) : null}
              {step.id === "style" ? (
                <StyleStep draft={draft} update={updateDraft} />
              ) : null}
              {step.id === "review" ? (
                <ReviewStep draft={draft} onEdit={goTo} />
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Sticky action */}
      <footer className="pt-5">
        {error ? (
          <p className="mb-3 rounded-2xl bg-red-500/12 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        {index === LAST_STEP ? (
          <div className="flex flex-col gap-2.5">
            <Button size="lg" fullWidth onClick={runGeneration} disabled={generating}>
              <Sparkles size={18} />
              Generate my packing list
            </Button>
            <button
              type="button"
              onClick={resetDraft}
              className="focus-ring rounded-xl py-1 text-xs text-white/35 transition-colors hover:text-white/60"
            >
              Reset these answers
            </button>
          </div>
        ) : (
          <Button size="lg" fullWidth onClick={next} disabled={!canContinue}>
            Continue
            <ArrowRight size={18} />
          </Button>
        )}
      </footer>
    </div>
  );
}
