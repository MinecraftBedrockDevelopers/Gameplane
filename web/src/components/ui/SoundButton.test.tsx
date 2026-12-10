import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetSoundStateForTests, setSoundEnabled } from "@/lib/sound";
import { SoundButton } from "./SoundButton";

class FakeAudio {
  static instances: FakeAudio[] = [];
  src = "";
  volume = 1;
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

describe("SoundButton", () => {
  it("renders a HeroUI button with the given children", () => {
    render(<SoundButton>Start</SoundButton>);
    expect(screen.getByRole("button", { name: "Start" })).toBeInTheDocument();
  });

  it("plays the click cue on press when sounds are enabled", async () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);
    const user = userEvent.setup();

    render(<SoundButton>Start</SoundButton>);
    await user.click(screen.getByRole("button", { name: "Start" }));

    expect(FakeAudio.instances).toHaveLength(1);
    expect(FakeAudio.instances[0].src).toContain("/sounds/clicks/");
    expect(FakeAudio.instances[0].play).toHaveBeenCalledTimes(1);
  });

  it("stays silent when sounds are muted", async () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    const user = userEvent.setup();

    render(<SoundButton>Start</SoundButton>);
    await user.click(screen.getByRole("button", { name: "Start" }));

    expect(FakeAudio.instances).toHaveLength(0);
  });

  it("supports a custom cue and stays silent with pressCue={null}", async () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);
    const user = userEvent.setup();

    const { rerender } = render(<SoundButton pressCue="success">Start</SoundButton>);
    await user.click(screen.getByRole("button", { name: "Start" }));
    expect(FakeAudio.instances[0].src).toContain("/sounds/cues/success.mp3");

    FakeAudio.instances = [];
    rerender(<SoundButton pressCue={null}>Start</SoundButton>);
    await user.click(screen.getByRole("button", { name: "Start" }));
    expect(FakeAudio.instances).toHaveLength(0);
  });

  it("forwards onPress to the caller", async () => {
    vi.stubGlobal("Audio", FakeAudio as unknown as typeof Audio);
    setSoundEnabled(true);
    const onPress = vi.fn();
    const user = userEvent.setup();

    render(<SoundButton onPress={onPress}>Start</SoundButton>);
    await user.click(screen.getByRole("button", { name: "Start" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
