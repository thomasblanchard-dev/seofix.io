import "@testing-library/jest-dom/vitest";
import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setup } from "../test/setup";

const { mockPush, mockUseSession } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockUseSession: vi.fn(),
}));

// Mock next/navigation with a trackable router.push
vi.mock("next/navigation", async () => {
  const actual = await vi.importActual("next/navigation");
  return {
    ...actual,
    useRouter: () => ({
      push: mockPush,
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
    }),
    useSearchParams: () => new URLSearchParams(),
  };
});

// Mock next/image
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => <img {...props} />,
}));

// Mock useSession as a named export
vi.mock("@/lib/auth-client", () => ({
  authClient: {},
  useSession: mockUseSession,
}));

import { HeroForm } from "../src/features/landing/hero";

describe("HeroForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render URL input and submit button", () => {
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
    });

    setup(<HeroForm />);

    expect(
      screen.getByPlaceholderText("https://yourwebsite.com"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /audit my site/i }),
    ).toBeInTheDocument();
  });

  it("should not navigate when URL is empty", async () => {
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
    });

    const { user } = setup(<HeroForm />);

    const button = screen.getByRole("button", { name: /audit my site/i });
    await user.click(button);

    expect(mockPush).not.toHaveBeenCalled();
  });

  it("should redirect visitor to /auth/signin with callbackUrl containing the entered URL", async () => {
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
    });

    const { user } = setup(<HeroForm />);

    const input = screen.getByPlaceholderText("https://yourwebsite.com");
    await user.type(input, "https://example.com");

    const button = screen.getByRole("button", { name: /audit my site/i });
    await user.click(button);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledTimes(1);
      const calledUrl = mockPush.mock.calls[0][0] as string;
      // Should go to /auth/signin
      expect(calledUrl).toContain("/auth/signin");
      // Should include callbackUrl
      expect(calledUrl).toContain("callbackUrl=");
      // Decode the callbackUrl and verify it contains the entered URL
      const params = new URLSearchParams(calledUrl.split("?")[1]);
      const callbackUrl = decodeURIComponent(params.get("callbackUrl") ?? "");
      expect(callbackUrl).toContain("/orgs");
      expect(callbackUrl).toContain("https://example.com");
    });
  });

  it("should redirect logged-in user to /orgs with the entered URL", async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: { id: "1", name: "Test", email: "test@test.com" },
        session: { id: "s1" },
      },
      isPending: false,
      error: null,
    });

    const { user } = setup(<HeroForm />);

    const input = screen.getByPlaceholderText("https://yourwebsite.com");
    await user.type(input, "https://mysite.com");

    const button = screen.getByRole("button", { name: /audit my site/i });
    await user.click(button);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledTimes(1);
      const calledUrl = mockPush.mock.calls[0][0] as string;
      // Should go to /orgs
      expect(calledUrl).toContain("/orgs");
      // Should include the entered URL as a query param
      expect(calledUrl).toContain(encodeURIComponent("https://mysite.com"));
    });
  });

  it("should accept domain without protocol and still navigate", async () => {
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
      error: null,
    });

    const { user } = setup(<HeroForm />);

    const input = screen.getByPlaceholderText("https://yourwebsite.com");
    await user.type(input, "example.com");

    const button = screen.getByRole("button", { name: /audit my site/i });
    await user.click(button);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledTimes(1);
      const calledUrl = mockPush.mock.calls[0][0] as string;
      expect(calledUrl).toContain("/auth/signin");
      // Decode the callbackUrl and verify the URL is normalized with https://
      const params = new URLSearchParams(calledUrl.split("?")[1]);
      const callbackUrl = decodeURIComponent(params.get("callbackUrl") ?? "");
      expect(callbackUrl).toContain("https://example.com");
    });
  });
});
