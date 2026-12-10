import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  SOUND_CUES,
  isSoundEnabled,
  lifecycleCue,
  pickSampleIndex,
  playCue,
  preloadCue,
  resetSoundStateForTests,
  setSoundEnabled,
} from "./sound";

class FakeAudio {
  static instances: FakeAudio[] = [];
  src: string;
  volume = 1;
  preload = "";
  play = vi.fn(() => Promise.resolve());

  constructor(url?: string) {
    this.src = url ?? "";
    FakeAudio.instances.push(this);
  }
}

beforeEach(() => {
  resetSoundStateForTests();
  FakeAudio.instances = [];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sound state", () => {
  it("is muted by default", () => {
    expect(isSoundEnabled()).toBe(false);
    expect(playCue("click")).toBe(false);
    expect(FakeAudio.instances).toHaveLength(0);
  });

  it("tracks the enabled flag", () => {
    setSoundEnabled(true);
    expect(isSoundEnabled()).toBe(true);
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
  });
});

describe("playCue", () => {
  it("plays the first click sample through a fresh Audio element", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);

    expect(playCue("click", () => 0)).toBe(true);
    expect(FakeAudio.instances).toHaveLength(1);
    const audio = FakeAudio.instances[0];
    expect(audio.src).toContain("/sounds/clicks/");
    expect(audio.volume).toBe(SOUND_CUES.click.volume);
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it("rotates the click family without repeating the previous sample", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);

    const sources: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      playCue("click", () => 0);
      sources.push(FakeAudio.instances[i].src);
    }
    // With random() always 0, the rotation must advance instead of repeating.
    const files = sources.map((src) => src.split("/").pop());
    for (let i = 1; i < files.length; i += 1) {
      expect(files[i]).not.toBe(files[i - 1]);
    }
    expect(new Set(files).size).toBe(SOUND_CUES.click.files.length);
  });

  it("plays single-file cues at their configured volume", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);

    expect(playCue("success", () => 0)).toBe(true);
    const audio = FakeAudio.instances[0];
    expect(audio.src).toContain("/sounds/cues/success.mp3");
    expect(audio.volume).toBe(SOUND_CUES.success.volume);
  });

  it("swallows play() rejections", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);
    const failing = new FakeAudio();
    failing.play = vi.fn(() => Promise.reject(new Error("autoplay blocked")));
    vi.stubGlobal("Audio", vi.fn(() => failing));

    expect(playCue("error", () => 0)).toBe(true);
    expect(failing.play).toHaveBeenCalledTimes(1);
  });

  it("returns false when the Audio API is unavailable", () => {
    vi.stubGlobal("Audio", undefined);
    setSoundEnabled(true);
    expect(playCue("click", () => 0)).toBe(false);
  });

  it("never plays for unknown behavior when muted, even with rotation state", () => {
    setSoundEnabled(true);
    playCue("click", () => 0);
    setSoundEnabled(false);
    expect(playCue("click", () => 0)).toBe(false);
    expect(FakeAudio.instances).toHaveLength(0);
  });
});

describe("pickSampleIndex", () => {
  it("returns the only sample for single-file cues", () => {
    expect(pickSampleIndex("success", 1, () => 0)).toBe(0);
  });

  it("returns -1 for an empty sample list", () => {
    expect(pickSampleIndex("click", 0, () => 0)).toBe(-1);
  });

  it("never repeats the previous sample across many draws", () => {
    const draws = [0.1, 0.5, 0.9, 0.2, 0.7, 0.4, 0.99, 0.05];
    let call = 0;
    const seen: number[] = [];
    for (let i = 0; i < draws.length * 2; i += 1) {
      const index = pickSampleIndex("click", 3, () => draws[call % draws.length]);
      call += 1;
      if (i > 0) expect(index).not.toBe(seen[i - 1]);
      seen.push(index);
    }
  });
});

describe("preloadCue", () => {
  it("warms every sample of a cue without playing", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);

    preloadCue("click");
    expect(FakeAudio.instances).toHaveLength(SOUND_CUES.click.files.length);
    for (const audio of FakeAudio.instances) expect(audio.play).not.toHaveBeenCalled();
  });

  it("does nothing while muted", () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    preloadCue("click");
    expect(FakeAudio.instances).toHaveLength(0);
  });
});

describe("lifecycleCue", () => {
  it("maps lifecycle verbs to semantic cues", () => {
    expect(lifecycleCue("start")).toBe("success");
    expect(lifecycleCue("restart")).toBe("success");
    expect(lifecycleCue("stop")).toBe("close");
    expect(lifecycleCue("wake")).toBe("toggleOn");
  });
});
