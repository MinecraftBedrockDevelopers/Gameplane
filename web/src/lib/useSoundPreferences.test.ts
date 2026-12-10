import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { isSoundEnabled, resetSoundStateForTests } from "@/lib/sound";
import { SOUND_PREFS_STORAGE_KEY, readStoredSoundPreference, useSoundPreferences } from "./useSoundPreferences";

beforeEach(() => {
  resetSoundStateForTests();
  localStorage.removeItem(SOUND_PREFS_STORAGE_KEY);
});

afterEach(() => {
  resetSoundStateForTests();
});

describe("readStoredSoundPreference", () => {
  it("defaults to muted when nothing is stored", () => {
    expect(readStoredSoundPreference()).toBe(false);
  });

  it("reads an enabled preference", () => {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, JSON.stringify({ enabled: true }));
    expect(readStoredSoundPreference()).toBe(true);
  });

  it("reads an explicitly disabled preference", () => {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, JSON.stringify({ enabled: false }));
    expect(readStoredSoundPreference()).toBe(false);
  });

  it("falls back to muted on corrupt JSON", () => {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, "{oops");
    expect(readStoredSoundPreference()).toBe(false);
  });

  it("falls back to muted on non-object payloads", () => {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, "null");
    expect(readStoredSoundPreference()).toBe(false);
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, "5");
    expect(readStoredSoundPreference()).toBe(false);
  });
});

describe("useSoundPreferences", () => {
  it("starts muted and keeps the engine in sync", () => {
    const { result } = renderHook(() => useSoundPreferences());
    expect(result.current.soundEnabled).toBe(false);
    expect(isSoundEnabled()).toBe(false);
  });

  it("persists enabling to localStorage and the playback engine", () => {
    const { result } = renderHook(() => useSoundPreferences());

    act(() => result.current.setSoundEnabled(true));

    expect(result.current.soundEnabled).toBe(true);
    expect(isSoundEnabled()).toBe(true);
    expect(JSON.parse(localStorage.getItem(SOUND_PREFS_STORAGE_KEY) ?? "")).toEqual({ enabled: true });
  });

  it("persists disabling again", () => {
    localStorage.setItem(SOUND_PREFS_STORAGE_KEY, JSON.stringify({ enabled: true }));
    const { result } = renderHook(() => useSoundPreferences());
    expect(result.current.soundEnabled).toBe(true);

    act(() => result.current.setSoundEnabled(false));

    expect(result.current.soundEnabled).toBe(false);
    expect(isSoundEnabled()).toBe(false);
    expect(JSON.parse(localStorage.getItem(SOUND_PREFS_STORAGE_KEY) ?? "")).toEqual({ enabled: false });
  });
});
