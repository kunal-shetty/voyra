"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-accent-500 to-accent-400 text-ink-1000 font-semibold shadow-[0_10px_30px_-10px_rgba(255,107,90,0.7)]",
  secondary: "glass text-white font-medium hover:bg-white/10",
  ghost: "text-white/70 font-medium hover:text-white hover:bg-white/5",
  danger:
    "bg-red-500/15 text-red-300 font-medium border border-red-500/25 hover:bg-red-500/25",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-xl",
  md: "h-11 px-5 text-sm rounded-2xl",
  lg: "h-14 px-6 text-base rounded-2xl",
};

export interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
}

/**
 * Motion lives here once so every button across the app gets the same
 * 180–250ms press feel the design doc asks for.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", fullWidth, ...props },
    ref,
  ) {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -1 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className={cn(
          "focus-ring inline-flex select-none items-center justify-center gap-2",
          "transition-colors disabled:pointer-events-none disabled:opacity-40",
          VARIANTS[variant],
          SIZES[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      />
    );
  },
);
