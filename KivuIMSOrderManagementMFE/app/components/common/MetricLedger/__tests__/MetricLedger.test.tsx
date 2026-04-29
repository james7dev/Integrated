import React from "react";
import { render, screen } from "@testing-library/react";
import MetricLedger from "../MetricLedger";

// Mock MetricCard to simplify testing
jest.mock("../MetricCard", () => ({
  __esModule: true,
  default: ({
    kpiMetric,
    period
  }: {
    kpiMetric: { id: string; title: string };
    period: string;
  }) => (
    <div data-testid="metric-card">
      {kpiMetric.title} - {period}
    </div>
  )
}));

describe("MetricLedger", () => {
  const mockKpis = [
    {
      id: "revenue",
      title: "Revenue",
      value: "$100,000",
      trend: 10,
      positive: true,
      spark: [1, 2, 3, 4, 5]
    },
    {
      id: "orders",
      title: "Orders",
      value: "500",
      trend: 5,
      positive: true,
      spark: [10, 20, 15, 30, 25]
    },
    {
      id: "customers",
      title: "Customers",
      value: "200",
      trend: -2,
      positive: false
    }
  ];

  it("renders with default props", () => {
    render(<MetricLedger kpis={mockKpis} period="this month" />);
    expect(screen.getByText("Revenue - this month")).toBeInTheDocument();
    expect(screen.getByText("Orders - this month")).toBeInTheDocument();
    expect(screen.getByText("Customers - this month")).toBeInTheDocument();
  });

  it("renders with custom columns", () => {
    const columns = { xs: 2, sm: 3, md: 4, lg: 6 };
    render(
      <MetricLedger kpis={mockKpis} period="this month" columns={columns} />
    );
    expect(screen.getAllByTestId("metric-card")).toHaveLength(3);
  });

  it("renders with custom gap", () => {
    render(<MetricLedger kpis={mockKpis} period="this month" gap={4} />);
    expect(screen.getAllByTestId("metric-card")).toHaveLength(3);
  });

  it("renders with empty kpis array", () => {
    render(<MetricLedger kpis={[]} period="this month" />);
    expect(screen.queryByTestId("metric-card")).not.toBeInTheDocument();
  });

  it("renders with single kpi", () => {
    const singleKpi = [mockKpis[0]];
    render(<MetricLedger kpis={singleKpi} period="this month" />);
    expect(screen.getAllByTestId("metric-card")).toHaveLength(1);
  });

  it("renders with custom columns (xs only)", () => {
    render(
      <MetricLedger kpis={mockKpis} period="this month" columns={{ xs: 1 }} />
    );
    expect(screen.getAllByTestId("metric-card")).toHaveLength(3);
  });

  it("renders with custom columns (lg only)", () => {
    render(
      <MetricLedger kpis={mockKpis} period="this month" columns={{ lg: 2 }} />
    );
    expect(screen.getAllByTestId("metric-card")).toHaveLength(3);
  });

  it("renders kpis with different periods", () => {
    render(<MetricLedger kpis={mockKpis} period="last month" />);
    expect(screen.getByText("Revenue - last month")).toBeInTheDocument();
  });
});
