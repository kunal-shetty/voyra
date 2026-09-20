/**
 * Local-first persistence.
 *
 * Everything lives in IndexedDB so the app works with no account and no
 * network — which is the whole point of the Android WebView build. Supabase
 * (when we add it) becomes a sync target, not the source of truth.
 *
 * `idb` is a ~1KB promise wrapper over the raw API; we could hand-roll this,
 * but the raw API is a callback minefield and not worth reimplementing.
 */

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Trip } from "./types";

export interface PackPilotDB extends DBSchema {
  trips: {
    key: string;
    value: Trip;
    indexes: { "by-created": string };
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = "packpilot";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PackPilotDB>> | null = null;

function getDB(): Promise<IDBPDatabase<PackPilotDB>> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available"));
  }

  dbPromise ??= openDB<PackPilotDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("trips")) {
        const trips = db.createObjectStore("trips", { keyPath: "id" });
        trips.createIndex("by-created", "createdAt");
      }
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta");
      }
    },
  });

  return dbPromise;
}

/* -------------------------------- trips -------------------------------- */

export async function getAllTrips(): Promise<Trip[]> {
  try {
    const db = await getDB();
    return await db.getAll("trips");
  } catch {
    // Private browsing / storage disabled: degrade to an empty, working app.
    return [];
  }
}

export async function putTrip(trip: Trip): Promise<void> {
  try {
    const db = await getDB();
    await db.put("trips", trip);
  } catch {
    /* non-fatal */
  }
}

export async function deleteTrip(id: string): Promise<void> {
  try {
    const db = await getDB();
    await db.delete("trips", id);
  } catch {
    /* non-fatal */
  }
}

export async function clearTrips(): Promise<void> {
  try {
    const db = await getDB();
    await db.clear("trips");
  } catch {
    /* non-fatal */
  }
}

/* --------------------------------- meta -------------------------------- */

export async function getMeta<T>(key: string): Promise<T | undefined> {
  try {
    const db = await getDB();
    return (await db.get("meta", key)) as T | undefined;
  } catch {
    return undefined;
  }
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  try {
    const db = await getDB();
    await db.put("meta", value, key);
  } catch {
    /* non-fatal */
  }
}

/** Rough storage usage, for the profile screen. */
export async function estimateStorage(): Promise<{
  usage: number;
  quota: number;
} | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
    return null;
  }
  try {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return { usage, quota };
  } catch {
    return null;
  }
}
