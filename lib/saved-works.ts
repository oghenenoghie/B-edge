"use client";

import { useSyncExternalStore } from "react";

/**
 * Works a visitor has saved, newest first. Kept in this browser only: there
 * are no collector accounts. /saved sends the ids to look the works up, and
 * they are not stored on the server.
 */
const KEY = "b-edge:saved-works";
/** Also the most /api/saved will look up; the oldest drops off past this. */
export const MAX_SAVED = 100;

const NONE: string[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let ids: string[] = NONE;

function parse(value: string | null): string[] {
  if (!value) return NONE;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string").slice(0, MAX_SAVED) : NONE;
  } catch {
    return NONE;
  }
}

function read(): string[] {
  try {
    const stored = window.localStorage.getItem(KEY);
    // Same array while nothing changed, or useSyncExternalStore would loop.
    if (stored !== raw) {
      raw = stored;
      ids = parse(stored);
    }
  } catch {
    // Storage is blocked: saves then last until the page is closed.
  }
  return ids;
}

function write(next: string[]) {
  ids = next;
  try {
    const value = JSON.stringify(next);
    window.localStorage.setItem(KEY, value);
    raw = value;
  } catch {
    // As above.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useSavedWorks(): string[] {
  return useSyncExternalStore(subscribe, read, () => NONE);
}

export function toggleSaved(id: string) {
  const current = read();
  write(current.includes(id) ? current.filter((saved) => saved !== id) : [id, ...current].slice(0, MAX_SAVED));
}

export function forgetSaved(gone: string[]) {
  if (gone.length) write(read().filter((id) => !gone.includes(id)));
}
