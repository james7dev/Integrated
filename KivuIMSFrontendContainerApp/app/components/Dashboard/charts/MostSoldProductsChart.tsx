import React, { FC } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { PieChart } from "@mui/x-charts/PieChart";
import { ProductData } from "../types/dashboardTypes";

interface MostSoldProductsChartProps {
  productData: ProductData[];
}

const MostSoldProductsChart: FC<MostSoldProductsChartProps> = ({
  productData
}) => {
  const nonZero = productData.filter((d) => d.percent > 0);

  return (
    <Accordion
      defaultExpanded
      sx={{
        borderRadius: 2,
        boxShadow: 1,
        bgcolor: "background.paper"
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          bgcolor: "background.default",
          borderBottom: "1px solid",
          borderColor: "divider",
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
          px: 2
        }}
      >
        <Typography fontWeight={600}>Most sold products</Typography>
      </AccordionSummary>

      <AccordionDetails>
        {nonZero.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
            No product sales data for this period.
          </Typography>
        ) : (
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              p: 2
            }}
          >
            <PieChart
              height={300}
              series={[
                {
                  data: nonZero.map((d, i) => ({
                    id: i,
                    value: d.percent,
                    label: d.name
                  })),
                  innerRadius: 50,
                  cornerRadius: 5,
                  paddingAngle: 3,
                  arcLabel: "value"
                }
              ]}
              slotProps={{
                legend: {
                  direction: "horizontal",
                  position: { vertical: "bottom", horizontal: "center" }
                }
              }}
            />
          </Box>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default MostSoldProductsChart;
