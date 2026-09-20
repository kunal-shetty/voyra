import { cn } from "@/lib/utils";

export interface PilotMarkProps {
  size?: number;
  className?: string;
}

/**
 * The app mark: a rounded gradient tile with a paper plane.
 * Drawn with plain SVG rather than an icon font so it renders identically in
 * the Android WebView and in the Play Store listing.
 */
export function PilotMark({ size = 40, className }: PilotMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-2xl",
        className,
      )}
      style={{
        width: size,
        height: size,
        background:
          "linear-gradient(135deg, var(--color-accent-500), var(--color-accent-400) 55%, var(--color-flight-500))",
        boxShadow: "0 10px 30px -10px rgba(255,107,90,0.65)",
      }}
      aria-hidden
    >
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-ink-1000)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17.8 19.2 16 11l3.5-3.5a2.12 2.12 0 0 0-3-3L13 8 4.8 6.2a.5.5 0 0 0-.5.8l3.2 5.2a1 1 0 0 0 1.5.2l2.3-2.3 3.4 3.4a1 1 0 0 0 1.6-.4l1-3.1" />
      </svg>
    </span>
  );
}
