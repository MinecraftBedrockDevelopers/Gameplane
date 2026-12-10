import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { screen } from "@testing-library/react";
import { render } from "@testing-library/react";
import { LayoutDashboard, Server } from "lucide-react";
import { Sidebar } from "./Sidebar";
import type { SidebarNavGroup } from "./Sidebar";
import type { User } from "@/types";

// Mock TanStack Router (same pattern as Sidebar.test.tsx)
const mockLocation = { pathname: "/" };
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: { children: ReactNode; to: string } & Record<string, unknown>) => (
    <a href={to} {...rest}>{children}</a>
  ),
  useLocation: () => mockLocation,
}));

beforeEach(() => {
  mockLocation.pathname = "/";
});

const mockUser: User = {
  id: 1,
  username: "testuser",
  displayName: "Test User",
  email: "test@example.com",
  role: "admin",
};

const nav: SidebarNavGroup[] = [
  {
    label: "General",
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
];

describe("Sidebar sound toggle", () => {
  it("renders the sound toggle in the footer when the callback is provided", () => {
    render(
      <Sidebar
        navItems={nav}
        user={mockUser}
        variant="fixed"
        onLogout={() => undefined}
        soundEnabled={true}
        onSoundToggle={() => undefined}
      />,
    );

    const toggle = screen.getByLabelText(/Sound effects/i);
    expect(toggle).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("reflects the muted state", () => {
    render(
      <Sidebar
        navItems={nav}
        user={mockUser}
        variant="fixed"
        onLogout={() => undefined}
        soundEnabled={false}
        onSoundToggle={() => undefined}
      />,
    );

    expect(screen.getByLabelText(/Sound effects/i)).toHaveAttribute("aria-pressed", "false");
  });

  it("renders no sound toggle without the callback", () => {
    render(
      <Sidebar navItems={nav} user={mockUser} variant="fixed" onLogout={() => undefined} />,
    );

    expect(screen.queryByLabelText(/Sound effects/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).toBeInTheDocument();
  });

  it("keeps the server nav item rendering alongside the toggle", () => {
    const withServers: SidebarNavGroup[] = [
      { label: "General", items: [{ to: "/servers", label: "Servers", icon: Server }] },
    ];
    render(
      <Sidebar
        navItems={withServers}
        user={mockUser}
        variant="fixed"
        onLogout={() => undefined}
        soundEnabled={true}
        onSoundToggle={() => undefined}
      />,
    );

    expect(screen.getByText("Servers")).toBeInTheDocument();
    expect(screen.getByLabelText(/Sound effects/i)).toBeInTheDocument();
  });
});
