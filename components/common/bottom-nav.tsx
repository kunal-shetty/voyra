"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Home, Luggage, User } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/trips", label: "Trips", icon: Luggage },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/profile", label: "You", icon: User },
] as const;

/**
 * Bottom tab bar. Sits above the safe-area inset so it clears Android's
 * gesture bar inside the WebView.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-safe">
      <div className="mb-2 mx-3 w-full max-w-md rounded-3xl glass-strong p-1.5">
        <ul className="flex items-stretch">
          {ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || pathname.startsWith(`${href}/`);

            return (
              <li key={href} className="relative flex-1">
                <Link
                  href={href}
                  className={cn(
                    "focus-ring relative flex flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-[11px] font-medium transition-colors",
                    active ? "text-white" : "text-white/45 hover:text-white/70",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-white/10"
                    />
                  ) : null}
                  <Icon
                    size={19}
                    strokeWidth={active ? 2.4 : 1.9}
                    className="relative"
                  />
                  <span className="relative">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
