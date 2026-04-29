export type ChartPeriod = "1d" | "7d" | "1m" | "3m" | "6m" | "1y";

export interface KPI {
  id: string;
  title: string;
  value: string;
  trend: number;
  positive?: boolean;
  spark?: number[];
  /** Optional theme color or hex for the value (e.g. subscription status, expiry warning). */
  valueColor?: string;
  /** Full amount for tooltip when value is shortened (e.g. "KES 3.2M" → "KES 3,200,000"). */
  valueFull?: string;
}

export interface MonthlyData {
  month: string;
  sales: number;
  inventory: number;
}

export interface CategoryData {
  label: string;
  value: number;
}

/** Most-sold (or share) distribution for dashboard pie charts */
export interface ProductData {
  name: string;
  percent: number;
}

export interface DashboardData {
  kpis: KPI[];
  subscriptionKpis: KPI[];
  storeKpis: KPI[];
  supplierKpis: KPI[];
  customerKpis: KPI[];
  employeeKpis: KPI[];
  productKpis: KPI[];
  categoryKpis: KPI[];
  salesAndInventoryTrend: SalesAndInventoryTrend[];
  /** All product item states (aligned with backend enum), including zeros. */
  movement: CategoryData[];
  categories: CategoryData[];
  /** Chart-ready distributions (for comparison bar charts) */
  employeesByStatus: CategoryData[];
  employeesByRole: CategoryData[];
  storesByStatus: CategoryData[];
  suppliersByStatus: CategoryData[];
  customersByType: CategoryData[];
  productsByStatus: CategoryData[];
  categoriesByStatus: CategoryData[];
}

export interface MetricTimeRange {
  startDate: Date;
  endDate: Date;
}

export interface SalesAndInventoryTrend {
  date: Date; // e.g. "Jan", "Week 32", "Day 10"
  sales: number;
  inventory: number;
}
