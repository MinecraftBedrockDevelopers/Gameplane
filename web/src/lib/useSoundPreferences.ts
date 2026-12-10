// Local, per-browser sound preference (Phase 1 of the UI overhaul).
// Mirrors the theme-prefs pattern: a localStorage cache owned here keeps the
// playback state in lib/sound.ts in sync. Server-side persistence through
// the users/me preferences API is deferred until that typed API grows a
// sound field (Go change + migration) — tracked for a later phase.

import { useCallback, useEffect, useState } from "react";
import { setSoundEnabled as setSoundEngineEnabled } from "./sound";

export const SOUND_PREFS_STORAGE_KEY = "gameplane-sound-prefs";

interface SoundPrefs {
  enabled: boolean;
}

/**
 * Reads the stored preference. Muted by default; corrupt or blocked storage
 * falls back to the default so sound never turns itself on unexpectedly.
 */
export function readStoredSoundPreference(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_PREFS_STORAGE_KEY);
    if (raw === null) return false;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object") return false;
    return (parsed as Partial<SoundPrefs>).enabled === true;
  } catch {
    return false;
  }
}

function writeStoredSoundPreference(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, JSON.stringify({ enabled } satisfies SoundPrefs));
  } catch {
    // Storage blocked: the choice holds for this session only.
  }
}

/** Owns the sound-effects preference: localStorage cache + playback state. */
export function useSoundPreferences(): {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
} {
  const [enabled, setEnabledState] = useState<boolean>(readStoredSoundPreference);

  useEffect(() => {
    setSoundEngineEnabled(enabled);
  }, [enabled]);

  const setSoundEnabled = useCallback((value: boolean) => {
    setEnabledState(value);
    writeStoredSoundPreference(value);
  }, []);

  return { soundEnabled: enabled, setSoundEnabled };
}
