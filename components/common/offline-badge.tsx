"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WifiOff } from "lucide-react";

/**
 * Offline indicator. Saved trips remain fully usable without a connection, so
 * this reassures rather than warns.
 */
export function OfflineBadge() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {offline ? (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          className="fixed inset-x-0 top-0 z-50 flex justify-center pt-safe"
        >
          <div className="mt-2 flex items-center gap-2 rounded-full bg-ink-800/90 px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
            <WifiOff size={13} />
            Offline — your saved trips still work
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
