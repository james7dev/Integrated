import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import DynamicTabs from "../../DynamicTabs";
import { ProfileTabConfig } from "../../../../types/config";

describe("DynamicTabs", () => {
  const mockTabs: ProfileTabConfig[] = [
    {
      id: 0,
      labelKey: "tab.general",
      defaultLabel: "General",
      ariaControls: "general-tab",
      content: <div data-testid="general-content">General Content</div>
    },
    {
      id: 1,
      labelKey: "tab.advanced",
      defaultLabel: "Advanced",
      ariaControls: "advanced-tab",
      content: <div data-testid="advanced-content">Advanced Content</div>
    },
    {
      id: 2,
      labelKey: "tab.settings",
      defaultLabel: "Settings",
      ariaControls: "settings-tab",
      content: <div data-testid="settings-content">Settings Content</div>
    }
  ];

  it("renders all tab labels", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);
    expect(screen.getByText("General")).toBeInTheDocument();
    expect(screen.getByText("Advanced")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("shows the first tab content by default", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);
    expect(screen.getByTestId("general-content")).toBeInTheDocument();
    expect(screen.queryByTestId("advanced-content")).not.toBeInTheDocument();
    expect(screen.queryByTestId("settings-content")).not.toBeInTheDocument();
  });

  it("switches tab content when tab is clicked", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);

    // Click on Advanced tab
    fireEvent.click(screen.getByText("Advanced"));
    expect(screen.getByTestId("advanced-content")).toBeInTheDocument();
    expect(screen.queryByTestId("general-content")).not.toBeInTheDocument();
  });

  it("respects defaultTab prop", () => {
    render(<DynamicTabs tabsConfig={mockTabs} defaultTab={1} />);
    expect(screen.getByTestId("advanced-content")).toBeInTheDocument();
    expect(screen.queryByTestId("general-content")).not.toBeInTheDocument();
  });

  it("has correct aria attributes on tabs", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);

    const generalTab = screen.getByRole("tab", { name: "General" });
    expect(generalTab).toHaveAttribute("id", "profile-tab-0");
  });

  it("renders with single tab", () => {
    const singleTab = [mockTabs[0]];
    render(<DynamicTabs tabsConfig={singleTab} />);
    expect(screen.getByText("General")).toBeInTheDocument();
  });

  it("handles keyboard navigation", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);

    const generalTab = screen.getByRole("tab", { name: "General" });

    // Simulate keyboard event
    fireEvent.keyDown(generalTab, { key: "ArrowRight" });

    // Tab should still be visible
    expect(screen.getByTestId("general-content")).toBeInTheDocument();
  });

  it("renders multiple tab contents correctly", () => {
    render(<DynamicTabs tabsConfig={mockTabs} />);

    // First tab content should be visible
    expect(screen.getByTestId("general-content")).toBeInTheDocument();

    // Click through tabs
    fireEvent.click(screen.getByText("Advanced"));
    expect(screen.getByTestId("advanced-content")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Settings"));
    expect(screen.getByTestId("settings-content")).toBeInTheDocument();
  });
});
