"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { ServiceWorkerRegistrar } from "./service-worker-registrar";
import { OfflineBadge } from "./offline-badge";

/**
 * Single client-side bootstrap point mounted once in the root layout.
 *
 * Hydration runs here rather than per-page so a trip opened directly by URL
 * (or via a PWA shortcut) already has data in memory by the time it renders.
 */
export function AppProviders() {
  const hydrate = useStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <>
      <ServiceWorkerRegistrar />
      <OfflineBadge />
    </>
  );
}
