"use client";

/**
 * App state.
 *
 * Deliberately a plain Zustand store rather than `persist` middleware: our
 * storage is async IndexedDB and we hydrate once on mount, which is easier to
 * reason about (and to render a skeleton for) than middleware that rehydrates
 * underneath the UI.
 *
 * Write-through policy: every mutation updates memory immediately, then
 * persists in the background. The UI never waits on IndexedDB.
 */

import { create } from "zustand";
import * as db from "./db";
import type { GenerationSource } from "./ai";
import type { Trip, TripDraft } from "./types";
import { addDays, toISODate } from "./utils";
import { nextTrip, sortTrips } from "./trips";

/* ------------------------------ draft ------------------------------ */

export function defaultDraft(): TripDraft {
  const start = addDays(new Date(), 14);
  const end = addDays(start, 6);
  return {
    destination: "",
    startDate: toISODate(start),
    endDate: toISODate(end),
    travelers: { adults: 1, kids: 0, babies: 0 },
    luggage: "carry-on",
    style: "vacation",
  };
}

interface StoreState {
  trips: Trip[];
  hydrated: boolean;
  draft: TripDraft;
  generating: boolean;
  lastSource: GenerationSource | null;
  lastWarning: string | null;

  hydrate: () => Promise<void>;
  updateDraft: (patch: Partial<TripDraft>) => void;
  resetDraft: () => void;
  /** Are the four onboarding answers complete enough to generate? */
  generate: () => Promise<Trip>;
  refreshTrip: (id: string) => Trip | undefined;
  toggleItem: (tripId: string, itemId: string) => void;
  setAllChecked: (tripId: string, checked: boolean) => void;
  removeTrip: (tripId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  tripById: (id: string) => Trip | undefined;
  upcoming: () => Trip | null;
}

/** Persist a single trip without blocking the caller. */
function persist(trip: Trip) {
  void db.putTrip(trip);
}

export const useStore = create<StoreState>((set, get) => ({
  trips: [],
  hydrated: false,
  draft: defaultDraft(),
  generating: false,
  lastSource: null,
  lastWarning: null,

  hydrate: async () => {
    const [trips, savedDraft] = await Promise.all([
      db.getAllTrips(),
      db.getMeta<TripDraft>("draft"),
    ]);
    set({
      trips: sortTrips(trips),
      draft: savedDraft ?? defaultDraft(),
      hydrated: true,
    });
  },

  updateDraft: (patch) => {
    const draft = { ...get().draft, ...patch };
    set({ draft });
    void db.setMeta("draft", draft);
  },

  resetDraft: () => {
    const draft = defaultDraft();
    set({ draft });
    void db.setMeta("draft", draft);
  },

  generate: async () => {
    const draft = get().draft;
    set({ generating: true, lastWarning: null, lastSource: null });

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });

      if (!res.ok) {
        throw new Error(`Generation failed (${res.status})`);
      }

      const payload = (await res.json()) as {
        trip: Trip;
        source: GenerationSource;
        warning?: string;
      };

      const trip = payload.trip;
      const trips = sortTrips([trip, ...get().trips.filter((t) => t.id !== trip.id)]);

      set({
        trips,
        generating: false,
        lastSource: payload.source,
        lastWarning: payload.warning ?? null,
      });

      persist(trip);
      return trip;
    } catch (error) {
      set({
        generating: false,
        lastWarning:
          error instanceof Error ? error.message : "Something went wrong",
      });
      throw error;
    }
  },

  refreshTrip: (id) => get().trips.find((t) => t.id === id),

  toggleItem: (tripId, itemId) => {
    const trips = get().trips.map((trip) => {
      if (trip.id !== tripId) return trip;
      const next: Trip = {
        ...trip,
        items: trip.items.map((item) =>
          item.id === itemId ? { ...item, checked: !item.checked } : item,
        ),
        updatedAt: new Date().toISOString(),
      };
      persist(next);
      return next;
    });

    set({ trips });
  },

  setAllChecked: (tripId, checked) => {
    const trips = get().trips.map((trip) => {
      if (trip.id !== tripId) return trip;
      const next: Trip = {
        ...trip,
        items: trip.items.map((item) => ({ ...item, checked })),
        updatedAt: new Date().toISOString(),
      };
      persist(next);
      return next;
    });

    set({ trips });
  },

  removeTrip: async (tripId) => {
    set({ trips: get().trips.filter((t) => t.id !== tripId) });
    await db.deleteTrip(tripId);
  },

  clearAll: async () => {
    set({ trips: [] });
    await db.clearTrips();
  },

  tripById: (id) => get().trips.find((t) => t.id === id),

  upcoming: () => nextTrip(get().trips),
}));
