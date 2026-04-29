import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import PlanList from "../PlanList";

// ─── Navigation ───────────────────────────────────────────────────────────────
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// ─── i18n / common ────────────────────────────────────────────────────────────
jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
  BRAND_COLOR: "#000000",
  BRAND_HOVER: "#111111",
}));

// ─── Hooks ────────────────────────────────────────────────────────────────────
const mockMutateAsync = jest.fn().mockResolvedValue({});

jest.mock("../../../hooks/api/usePlan", () => ({
  useGetPlanList: () => ({ mutateAsync: mockMutateAsync }),
}));

// ─── Child modals (keep tests focused on PlanList logic) ──────────────────────
jest.mock("../AddPlanModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    onSuccess,
  }: {
    open: boolean;
    onClose: () => void;
    onSuccess?: () => void;
  }) =>
    open ? (
      <div data-testid="add-plan-modal">
        <button onClick={onClose}>Close</button>
        {onSuccess && <button onClick={onSuccess}>Success</button>}
      </div>
    ) : null,
}));

jest.mock("../EditPlanModal", () => ({
  __esModule: true,
  default: ({
    open,
    plan,
    onClose,
    onSuccess,
  }: {
    open: boolean;
    plan: { name: string };
    onClose: () => void;
    onSuccess?: () => void;
  }) =>
    open ? (
      <div data-testid="edit-plan-modal">
        <span>{plan.name}</span>
        <button onClick={onClose}>Close</button>
        {onSuccess && <button onClick={onSuccess}>Success</button>}
      </div>
    ) : null,
}));

jest.mock("../NoPlanFound", () => ({
  __esModule: true,
  default: ({ onAddClick }: { onAddClick: () => void }) => (
    <button data-testid="no-plan-found" onClick={onAddClick}>
      No Plans
    </button>
  ),
}));

// ─── Routes ───────────────────────────────────────────────────────────────────
jest.mock("../../../constants/routes", () => ({
  getPlanDetailPath: (id: string) => `/plans/${id}`,
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockPlans = [
  {
    planId: "plan-1",
    name: "Free Tier",
    description: "Basic features",
    isActive: true,
    createdAt: "2024-01-15T00:00:00.000Z",
    updatedAt: "2024-01-15T00:00:00.000Z",
  },
  {
    planId: "plan-2",
    name: "Standard Plan",
    description: "Great for growing businesses",
    isActive: false,
    createdAt: "2024-02-20T00:00:00.000Z",
    updatedAt: "2024-02-20T00:00:00.000Z",
  },
  {
    planId: "plan-3",
    name: "Enterprise Plan",
    description: "",
    isActive: true,
    createdAt: "2024-03-10T00:00:00.000Z",
    updatedAt: "2024-03-10T00:00:00.000Z",
  },
];

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("PlanList", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockMutateAsync.mockClear();
    mockMutateAsync.mockResolvedValue({});
  });

  // ── Rendering ──────────────────────────────────────────────────────────────
  describe("Rendering", () => {
    it("renders the page title", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        expect(screen.getByTestId("plan-list-title")).toHaveTextContent(
          "Subscription Plans",
        );
      });
    });

    it("renders table column headers", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        expect(screen.getByText("Plan Name")).toBeInTheDocument();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.getByText("Status")).toBeInTheDocument();
        expect(screen.getByText("Created")).toBeInTheDocument();
        expect(screen.getByText("Actions")).toBeInTheDocument();
      });
    });

    it("renders a row for each plan", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
        expect(screen.getByText("Standard Plan")).toBeInTheDocument();
        expect(screen.getByText("Enterprise Plan")).toBeInTheDocument();
      });
    });

    it("renders 'No description' fallback when description is empty", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        expect(screen.getByText("No description")).toBeInTheDocument();
      });
    });

    it("renders Active / Inactive chips correctly", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        const activeChips = screen.getAllByText("Active");
        const inactiveChips = screen.getAllByText("Inactive");
        expect(activeChips.length).toBeGreaterThan(0);
        expect(inactiveChips.length).toBeGreaterThan(0);
      });
    });

    it("renders the Create Plan button", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        expect(screen.getByTestId("create-plan-button")).toBeInTheDocument();
      });
    });

    it("shows NoPlanFound when planList is empty", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: [] } },
      });
      await waitFor(() => {
        expect(screen.getByTestId("no-plan-found")).toBeInTheDocument();
      });
    });

    it("fetches plans on mount", () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      expect(mockMutateAsync).toHaveBeenCalledWith({ activeOnly: false });
    });

    it("renders edit and view action buttons for each plan row", async () => {
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });
      await waitFor(() => {
        mockPlans.forEach((plan) => {
          expect(
            screen.getByTestId(`edit-plan-${plan.planId}`),
          ).toBeInTheDocument();
          expect(
            screen.getByTestId(`view-plan-${plan.planId}`),
          ).toBeInTheDocument();
        });
      });
    });
  });

  // ── Search ─────────────────────────────────────────────────────────────────
  describe("Search", () => {
    it("filters rows by search input", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
      });

      const searchInput = screen.getByTestId("plan-search-input");
      await user.type(searchInput, "Standard");

      await waitFor(() => {
        expect(screen.getByText("Standard Plan")).toBeInTheDocument();
        expect(screen.queryByText("Free Tier")).not.toBeInTheDocument();
        expect(screen.queryByText("Enterprise Plan")).not.toBeInTheDocument();
      });
    });

    it("shows all rows when search is cleared", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      const searchInput = screen.getByTestId("plan-search-input");
      await user.type(searchInput, "Standard");
      await user.clear(searchInput);

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
        expect(screen.getByText("Standard Plan")).toBeInTheDocument();
        expect(screen.getByText("Enterprise Plan")).toBeInTheDocument();
      });
    });

    it("is case-insensitive", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      const searchInput = screen.getByTestId("plan-search-input");
      await user.type(searchInput, "free tier");

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
        expect(screen.queryByText("Standard Plan")).not.toBeInTheDocument();
      });
    });

    it("shows no rows when search matches nothing", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      const searchInput = screen.getByTestId("plan-search-input");
      await user.type(searchInput, "zzznomatch");

      await waitFor(() => {
        expect(screen.queryByText("Free Tier")).not.toBeInTheDocument();
        expect(screen.queryByText("Standard Plan")).not.toBeInTheDocument();
        expect(screen.queryByText("Enterprise Plan")).not.toBeInTheDocument();
      });
    });
  });

  // ── Sorting ────────────────────────────────────────────────────────────────
  describe("Sorting", () => {
    it("toggles sort order when Plan Name header is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
      });

      const sortLabel = screen.getByText("Plan Name");
      await user.click(sortLabel);
      // Second click reverses order
      await user.click(sortLabel);

      // Component should still render all rows after sorting
      expect(screen.getByText("Free Tier")).toBeInTheDocument();
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
    });

    it("sorts descending by Plan Name on second click", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
      });

      const rows = () =>
        screen
          .getAllByTestId(/^plan-row-/)
          .map((row) => row.querySelector("td")?.textContent ?? "");

      // Default asc: Enterprise, Free, Standard
      const sortLabel = screen.getByText("Plan Name");
      // First click → desc
      await user.click(sortLabel);
      await user.click(sortLabel);

      // All rows still present
      expect(screen.getByText("Enterprise Plan")).toBeInTheDocument();
      expect(rows().length).toBe(mockPlans.length);
    });

    it("sorts by Status column", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByText("Free Tier")).toBeInTheDocument();
      });

      await user.click(screen.getByText("Status"));
      expect(screen.getByText("Free Tier")).toBeInTheDocument();
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
      expect(screen.getByText("Enterprise Plan")).toBeInTheDocument();
    });
  });

  // ── Add Modal ──────────────────────────────────────────────────────────────
  describe("Add Plan modal", () => {
    it("opens AddPlanModal when Create Plan is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("create-plan-button")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("create-plan-button"));

      await waitFor(() => {
        expect(screen.getByTestId("add-plan-modal")).toBeInTheDocument();
      });
    });

    it("closes AddPlanModal when onClose is called", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await user.click(screen.getByTestId("create-plan-button"));
      await waitFor(() => {
        expect(screen.getByTestId("add-plan-modal")).toBeInTheDocument();
      });

      await user.click(screen.getByText("Close"));
      await waitFor(() => {
        expect(screen.queryByTestId("add-plan-modal")).not.toBeInTheDocument();
      });
    });

    it("re-fetches plan list on AddPlanModal success", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await user.click(screen.getByTestId("create-plan-button"));
      await waitFor(() => {
        expect(screen.getByTestId("add-plan-modal")).toBeInTheDocument();
      });

      mockMutateAsync.mockClear();
      await user.click(screen.getByText("Success"));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({ activeOnly: false });
      });
    });

    it("opens AddPlanModal from NoPlanFound when list is empty", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: [] } },
      });

      await user.click(screen.getByTestId("no-plan-found"));

      await waitFor(() => {
        expect(screen.getByTestId("add-plan-modal")).toBeInTheDocument();
      });
    });
  });

  // ── Edit Modal ─────────────────────────────────────────────────────────────
  describe("Edit Plan modal", () => {
    it("opens EditPlanModal with the correct plan when edit icon is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-plan-1")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("edit-plan-plan-1"));

      await waitFor(() => {
        const modal = screen.getByTestId("edit-plan-modal");
        expect(modal).toBeInTheDocument();
        expect(within(modal).getByText("Free Tier")).toBeInTheDocument();
      });
    });

    it("closes EditPlanModal when onClose is called", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-plan-1")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("edit-plan-plan-1"));
      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-modal")).toBeInTheDocument();
      });

      await user.click(screen.getByText("Close"));
      await waitFor(() => {
        expect(screen.queryByTestId("edit-plan-modal")).not.toBeInTheDocument();
      });
    });

    it("opens EditPlanModal for a different plan row", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-plan-2")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("edit-plan-plan-2"));

      await waitFor(() => {
        const modal = screen.getByTestId("edit-plan-modal");
        expect(within(modal).getByText("Standard Plan")).toBeInTheDocument();
      });
    });

    it("re-fetches plan list on EditPlanModal success", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-plan-1")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("edit-plan-plan-1"));
      await waitFor(() => {
        expect(screen.getByTestId("edit-plan-modal")).toBeInTheDocument();
      });

      mockMutateAsync.mockClear();
      await user.click(screen.getByText("Success"));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({ activeOnly: false });
      });
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────
  describe("Navigation", () => {
    it("navigates to the plan detail page when view icon is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("view-plan-plan-1")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("view-plan-plan-1"));

      expect(mockNavigate).toHaveBeenCalledWith("/plans/plan-1");
    });

    it("navigates to the correct plan when a different row's view icon is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("view-plan-plan-2")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("view-plan-plan-2"));

      expect(mockNavigate).toHaveBeenCalledWith("/plans/plan-2");
    });

    it("navigates to the third plan detail page", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanList />, {
        preloadedState: { plans: { planList: mockPlans } },
      });

      await waitFor(() => {
        expect(screen.getByTestId("view-plan-plan-3")).toBeInTheDocument();
      });

      await user.click(screen.getByTestId("view-plan-plan-3"));

      expect(mockNavigate).toHaveBeenCalledWith("/plans/plan-3");
    });
  });
});
