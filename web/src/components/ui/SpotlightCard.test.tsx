import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SpotlightCard } from "./SpotlightCard";

describe("SpotlightCard", () => {
  it("renders children inside the card with the spotlight class", () => {
    render(
      <SpotlightCard className="p-4">
        <p>card body</p>
      </SpotlightCard>,
    );
    expect(screen.getByText("card body")).toBeInTheDocument();
    expect(screen.getByText("card body").closest(".gp-spotlight")).not.toBeNull();
  });

  it("tracks the pointer into --spot-x/--spot-y CSS variables", () => {
    const { container } = render(<SpotlightCard><p>card body</p></SpotlightCard>);
    const card = container.querySelector(".gp-spotlight") as HTMLElement;
    card.getBoundingClientRect = () => ({
      left: 10, top: 20, width: 200, height: 100,
      right: 210, bottom: 120, x: 10, y: 20, toJSON: () => ({}),
    });

    fireEvent.pointerMove(card, { clientX: 110, clientY: 70 });

    expect(card.style.getPropertyValue("--spot-x")).toBe("100px");
    expect(card.style.getPropertyValue("--spot-y")).toBe("50px");
  });

  it("renders the glare band only in glare variant", () => {
    const { container, rerender } = render(<SpotlightCard variant="glare"><p>x</p></SpotlightCard>);
    expect(container.querySelector(".gp-glare-band")).not.toBeNull();
    expect(container.querySelector(".gp-spotlight")).toHaveAttribute("data-glare", "true");

    rerender(<SpotlightCard variant="spotlight"><p>x</p></SpotlightCard>);
    expect(container.querySelector(".gp-glare-band")).toBeNull();
  });

  it("renders a plain card without pointer tracking in none variant", () => {
    const { container } = render(<SpotlightCard variant="none"><p>x</p></SpotlightCard>);
    expect(container.querySelector(".gp-spotlight")).toBeNull();

    const card = container.firstElementChild as HTMLElement;
    card.getBoundingClientRect = () => ({
      left: 0, top: 0, width: 100, height: 50,
      right: 100, bottom: 50, x: 0, y: 0, toJSON: () => ({}),
    });
    fireEvent.pointerMove(card, { clientX: 50, clientY: 25 });
    expect(card.style.getPropertyValue("--spot-x")).toBe("");
  });
});
