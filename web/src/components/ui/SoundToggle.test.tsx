import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SoundToggle } from "./SoundToggle";

describe("SoundToggle", () => {
  it("renders with an accessible name and pressed state", () => {
    const onToggle = vi.fn();
    render(<SoundToggle enabled={true} onToggle={onToggle} />);

    const toggle = screen.getByLabelText(/Sound effects/i);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("reports unpressed while muted", () => {
    const onToggle = vi.fn();
    render(<SoundToggle enabled={false} onToggle={onToggle} />);

    expect(screen.getByLabelText(/Sound effects/i)).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onToggle with the flipped value", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<SoundToggle enabled={false} onToggle={onToggle} />);

    await user.click(screen.getByLabelText(/Sound effects/i));
    expect(onToggle).toHaveBeenCalledWith(true);

    rerender(<SoundToggle enabled={true} onToggle={onToggle} />);
    await user.click(screen.getByLabelText(/Sound effects/i));
    expect(onToggle).toHaveBeenCalledWith(false);
    expect(onToggle).toHaveBeenCalledTimes(2);
  });
});
