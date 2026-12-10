import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { resetSoundStateForTests, setSoundEnabled } from "@/lib/sound";
import { useDialogSound } from "./useDialogSound";

let audioContructor: ReturnType<typeof vi.fn>;

function stubAudio(): void {
  audioContructor = vi.fn(() => ({ src: "", volume: 1, play: vi.fn(() => Promise.resolve()) }));
  vi.stubGlobal("Audio", audioContructor);
}

function sources(): string[] {
  return audioContructor.mock.calls.map((args) => String(args[0] ?? ""));
}

beforeEach(() => {
  resetSoundStateForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetSoundStateForTests();
});

describe("useDialogSound", () => {
  it("stays silent on initial mount while closed", () => {
    stubAudio();
    renderHook(() => useDialogSound(false));
    expect(audioContructor).not.toHaveBeenCalled();
  });

  it("stays silent on initial mount when rendered already open", () => {
    stubAudio();
    renderHook(() => useDialogSound(true));
    expect(audioContructor).not.toHaveBeenCalled();
  });

  it("plays the open cue on a false→true transition", () => {
    stubAudio();
    setSoundEnabled(true);
    const { rerender } = renderHook(({ open }) => useDialogSound(open), { initialProps: { open: false } });

    rerender({ open: true });

    expect(audioContructor).toHaveBeenCalledTimes(1);
    expect(sources()[0]).toContain("/sounds/cues/open.mp3");
  });

  it("plays the close cue on a true→false transition", () => {
    stubAudio();
    setSoundEnabled(true);
    const { rerender } = renderHook(({ open }) => useDialogSound(open), { initialProps: { open: true } });

    rerender({ open: false });

    expect(audioContructor).toHaveBeenCalledTimes(1);
    expect(sources()[0]).toContain("/sounds/cues/close.mp3");
  });

  it("stays silent while muted", () => {
    stubAudio();
    const { rerender } = renderHook(({ open }) => useDialogSound(open), { initialProps: { open: false } });

    rerender({ open: true });
    rerender({ open: false });

    expect(audioContructor).not.toHaveBeenCalled();
  });
});
