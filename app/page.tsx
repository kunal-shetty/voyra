import Link from "next/link";
import { ArrowRight, CloudSun, Sparkles, WifiOff } from "lucide-react";
import { PilotMark } from "@/components/common/pilot-mark";
import { Button } from "@/components/ui/button";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Sized to your trip",
    body: "7 days in Tokyo is not 7 days in Reykjavik. Quantities and gear adapt.",
  },
  {
    icon: CloudSun,
    title: "Real weather",
    body: "Live forecasts when we have them, honest seasonal estimates when we don't.",
  },
  {
    icon: WifiOff,
    title: "Works offline",
    body: "Your list lives on your device. Airplane mode is fine.",
  },
];

export default function LandingPage() {
  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-10 pt-safe">
      {/* Hero */}
      <section className="flex flex-1 flex-col justify-center py-12">
        <PilotMark size={64} className="animate-float" />

        <h1 className="mt-7 text-[2.6rem] font-bold leading-[1.05] tracking-tight text-white">
          Pack right.
          <br />
          <span className="bg-gradient-to-r from-accent-400 to-flight-400 bg-clip-text text-transparent">
            Forget nothing.
          </span>
        </h1>

        <p className="mt-5 text-[15px] leading-relaxed text-white/60">
          Answer five questions. Get a packing list built around your
          destination, your dates, and the weather you&apos;ll actually meet.
        </p>

        <div className="mt-9 flex flex-col gap-3">
          <Link href="/trip/setup" className="w-full">
            <Button size="lg" fullWidth>
              Start packing
              <ArrowRight size={18} />
            </Button>
          </Link>

          <Link href="/home" className="w-full">
            <Button variant="secondary" size="lg" fullWidth>
              I already have trips
            </Button>
          </Link>
        </div>

        <p className="mt-4 text-center text-xs text-white/35">
          No account needed. Sign in only when you want to sync.
        </p>
      </section>

      {/* Value props */}
      <section className="flex flex-col gap-3">
        {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="glass flex items-start gap-3.5 rounded-3xl p-4"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/8">
              <Icon size={17} className="text-accent-400" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">{title}</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-white/50">
                {body}
              </p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
