import React, { FC, useMemo } from "react";
import { Typography, Box } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import {
  differenceInMonths,
  differenceInYears,
  format,
  isWithinInterval
} from "date-fns";
import {
  MetricTimeRange,
  SalesAndInventoryTrend
} from "../types/dashboardTypes";
import { fromZonedTime } from "date-fns-tz";
import {
  getAppTimeZone,
  getCalendarYmdInAppTimeZone
} from "../../../Utils/appTimeZone";

interface SalesVsInventoryTrendProps {
  metricData: SalesAndInventoryTrend[];
  metricRange: MetricTimeRange;
}

type TrendGranularity = "day" | "month" | "year";

/** Noon wall time in `timeZone` as a UTC instant; avoids `new Date(y,m,d)` (browser local). */
function bucketDateAtNoonInTimeZone(
  timeZone: string,
  year: number,
  month1to12: number,
  day: number
): Date {
  const local = `${year}-${String(month1to12).padStart(2, "0")}-${String(day).padStart(2, "0")}T12:00:00`;
  return fromZonedTime(local, timeZone);
}

/**
 * Backend often returns multiple buckets per calendar month (e.g. weekly rows).
 * MUI X BarChart band axis requires unique x categories — duplicate "Jan" labels
 * break tooltips (wrong month / zeros) and can cause visual glitches.
 * Exported for unit tests.
 */
export function aggregateSalesInventoryTrendByGranularity(
  points: SalesAndInventoryTrend[],
  granularity: TrendGranularity
): SalesAndInventoryTrend[] {
  const tz = getAppTimeZone();
  const map = new Map<
    string,
    { date: Date; sales: number; inventory: number }
  >();

  for (const p of points) {
    const { year: y, month: mo, day } = getCalendarYmdInAppTimeZone(p.date);
    let key: string;
    let bucketDate: Date;
    if (granularity === "year") {
      key = String(y);
      bucketDate = bucketDateAtNoonInTimeZone(tz, y, 1, 1);
    } else if (granularity === "month") {
      key = `${y}-${String(mo).padStart(2, "0")}`;
      bucketDate = bucketDateAtNoonInTimeZone(tz, y, mo, 1);
    } else {
      key = `${y}-${String(mo).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      bucketDate = bucketDateAtNoonInTimeZone(tz, y, mo, day);
    }
    const cur = map.get(key);
    if (cur) {
      cur.sales += p.sales;
      cur.inventory += p.inventory;
    } else {
      map.set(key, {
        date: bucketDate,
        sales: p.sales,
        inventory: p.inventory
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );
}

function formatChartLabel(d: Date, granularity: TrendGranularity): string {
  const timeZone = getAppTimeZone();
  if (granularity === "year") {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      timeZone
    }).format(d);
  }
  if (granularity === "month") {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      timeZone
    }).format(d);
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone
  }).format(d);
}

/**
 * Dynamic time-based chart visualizing Sales vs Inventory
 * for any MetricTimeRange (days, months, or years).
 */
const SalesVsInventoryTrend: FC<SalesVsInventoryTrendProps> = ({
  metricData,
  metricRange
}) => {
  const { startDate, endDate } = metricRange;

  // 🧮 Decide label granularity based on range
  const granularity = useMemo(() => {
    const totalMonths = differenceInMonths(endDate, startDate);
    const totalYears = differenceInYears(endDate, startDate);

    if (totalYears >= 2) return "year";
    if (totalMonths >= 2) return "month";
    return "day";
  }, [startDate, endDate]);

  // 🔍 Filter → aggregate to unique x-axis buckets → format labels
  const filteredData = useMemo(() => {
    const dataInRange = metricData.filter((d) =>
      isWithinInterval(d.date, { start: startDate, end: endDate })
    );

    const aggregated = aggregateSalesInventoryTrendByGranularity(
      dataInRange,
      granularity
    );

    return aggregated.map((d) => ({
      ...d,
      label: formatChartLabel(d.date, granularity)
    }));
  }, [metricData, startDate, endDate, granularity]);

  // 🏷️ Format readable date range for title
  const rangeLabel = useMemo(() => {
    const sameMonth =
      startDate.getMonth() === endDate.getMonth() &&
      startDate.getFullYear() === endDate.getFullYear();

    if (sameMonth) {
      return `${format(startDate, "MMM d")}–${format(endDate, "d, yyyy")}`;
    }
    return `${format(startDate, "MMM d, yyyy")} – ${format(endDate, "MMM d, yyyy")}`;
  }, [startDate, endDate]);

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Sales vs Inventory Trend ({rangeLabel})
      </Typography>
      {filteredData.length > 0 ? (
        <Box sx={{ width: "100%", overflowX: "auto", p: 1 }}>
          <BarChart
            height={300}
            xAxis={[
              {
                data: filteredData.map((d) => d.label),
                scaleType: "band"
              }
            ]}
            series={[
              {
                data: filteredData.map((d) => d.sales),
                label: "Sales",
                color: "#42A5F5"
              },
              {
                data: filteredData.map((d) => d.inventory),
                label: "Inventory",
                color: "#66BB6A"
              }
            ]}
            margin={{ top: 20, right: 24, bottom: 40, left: 64 }}
            sx={{
              "& .MuiChartsLegend-root": { mt: 1 }
            }}
          />
        </Box>
      ) : (
        <Typography color="text.secondary" p={2}>
          No data available for the selected range.
        </Typography>
      )}
    </Box>
  );
};

export default SalesVsInventoryTrend;
