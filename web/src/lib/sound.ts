// UI sound effects (Phase 1 of the UI overhaul).
//
// Semantic cues over a curated subset of the uisfx "minimal" pack (CC0 audio,
// romainsimon/uisfx) plus a multi-sample click family from
// joshwcomeau/button-sounds (MIT): the click cue rotates through several
// recordings of the same gesture, so repeated presses never sound identical.
// Every file is served same-origin from /sounds/ — the dashboard CSP has no
// media-src directive, so remote audio origins would be blocked.
// Muted by default; the sidebar footer toggle (SoundToggle) owns the user
// preference through useSoundPreferences. See public/sounds/ATTRIBUTION.md.

export type SoundCueId =
  | "click"
  | "toggleOn"
  | "toggleOff"
  | "success"
  | "error"
  | "delete"
  | "open"
  | "close"
  | "notification"
  | "back";

interface SoundCue {
  /** Asset paths under the sounds base URL. Multi-sample cues list several variants. */
  files: readonly string[];
  volume: number;
}

const soundBase = `${import.meta.env.BASE_URL}sounds/`;

export const SOUND_CUES: Readonly<Record<SoundCueId, SoundCue>> = {
  click: { files: ["clicks/halo-soft.mp3", "clicks/halo-shift.mp3", "clicks/halo-hard.mp3"], volume: 0.35 },
  toggleOn: { files: ["cues/toggle-on.mp3"], volume: 0.4 },
  toggleOff: { files: ["cues/toggle-off.mp3"], volume: 0.4 },
  success: { files: ["cues/success.mp3"], volume: 0.5 },
  error: { files: ["cues/error.mp3"], volume: 0.5 },
  delete: { files: ["cues/delete.mp3"], volume: 0.5 },
  open: { files: ["cues/open.mp3"], volume: 0.4 },
  close: { files: ["cues/close.mp3"], volume: 0.4 },
  notification: { files: ["cues/notification.mp3"], volume: 0.45 },
  back: { files: ["cues/back.mp3"], volume: 0.4 },
};

// --- playback state -----------------------------------------------------

let enabled = false;
const lastSampleIndex = new Map<SoundCueId, number>();

/** Test hook: clears playback state (enabled flag + rotation memory). */
export function resetSoundStateForTests(): void {
  enabled = false;
  lastSampleIndex.clear();
}

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

/**
 * Picks the next sample index for a cue, never repeating the previous one
 * (button-sounds-style multi-sample rotation). The injected `random` keeps
 * the rotation deterministic in tests.
 */
export function pickSampleIndex(cue: SoundCueId, count: number, random: () => number = Math.random): number {
  if (count <= 0) return -1;
  if (count === 1) return 0;
  const previous = lastSampleIndex.get(cue) ?? -1;
  let index = Math.floor(random() * count);
  if (index === previous) index = (index + 1) % count;
  lastSampleIndex.set(cue, index);
  return index;
}

function resolveUrl(file: string): string {
  return soundBase + file;
}

function createAudio(url: string): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  const audio = new Audio(url);
  audio.preload = "auto";
  return audio;
}

/**
 * Plays a cue. Returns true when playback was started; false when sounds are
 * muted or the Audio API is unavailable (tests, SSR). Playback errors
 * (autoplay policy, missing file) are swallowed — sound must never break an
 * interaction.
 */
export function playCue(cue: SoundCueId, random: () => number = Math.random): boolean {
  if (!enabled) return false;
  const definition = SOUND_CUES[cue];
  const index = pickSampleIndex(cue, definition.files.length, random);
  if (index < 0) return false;
  const audio = createAudio(resolveUrl(definition.files[index]));
  if (!audio) return false;
  audio.volume = definition.volume;
  void audio.play().catch(() => undefined);
  return true;
}

/** Warms the browser cache for a cue without playing it (after first enable). */
export function preloadCue(cue: SoundCueId): void {
  if (!enabled) return;
  for (const file of SOUND_CUES[cue].files) createAudio(resolveUrl(file));
}

export type LifecycleVerbCue = "start" | "stop" | "restart" | "wake";

/**
 * Semantic cue for a server lifecycle verb (wired in ServerActionsCard):
 * starting/restarting succeed audibly, stopping closes down, waking toggles on.
 */
export function lifecycleCue(verb: LifecycleVerbCue): SoundCueId {
  if (verb === "stop") return "close";
  if (verb === "wake") return "toggleOn";
  return "success";
}
