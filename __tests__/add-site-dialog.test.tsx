import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { setup } from "../test/setup";

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}));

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

// Mock server action to avoid openai import chain
vi.mock("@/features/sites/site.action", () => ({
  createSiteAction: vi.fn(),
}));

import { AddSiteDialog } from "../app/orgs/[orgSlug]/(navigation)/sites/_components/add-site-dialog";

describe("AddSiteDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render Add Site button", () => {
    setup(<AddSiteDialog />);

    expect(
      screen.getByRole("button", { name: /add site/i }),
    ).toBeInTheDocument();
  });

  it("should open dialog when clicking Add Site", async () => {
    const { user } = setup(<AddSiteDialog />);

    await user.click(screen.getByRole("button", { name: /add site/i }));

    expect(screen.getByText("Add a new site")).toBeInTheDocument();
    expect(screen.getByLabelText(/site name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/url/i)).toBeInTheDocument();
  });

  it("should not auto-open dialog", () => {
    setup(<AddSiteDialog />);

    expect(screen.queryByText("Add a new site")).not.toBeInTheDocument();
  });
});
