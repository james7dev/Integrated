import React from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { Plan } from "./types/planTypes";
import { FeatureCode } from "../Features/enums/featureEnums";
import { useKivunovaTranslation } from "@kivunova/kivufrontendcommon";

interface PlanCardProps {
  plan: Plan;
  price?: number;
  currency?: string;
  billingCycle?: string;
  features?: Array<{
    featureCode: FeatureCode;
    name: string;
    included: boolean;
  }>;
  onSubscribe?: (planId: string) => void;
  isPopular?: boolean;
  color?: "blue" | "purple" | "pink";
}

const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  price,
  billingCycle = "PER MONTH",
  features = [],
  onSubscribe,
  isPopular = false,
  color = "blue",
}) => {
  const { t } = useKivunovaTranslation();

  const colorMap = {
    blue: {
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      solid: "#667eea",
      hover: "#5568d3",
    },
    purple: {
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      solid: "#f093fb",
      hover: "#e082f0",
    },
    pink: {
      gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      solid: "#fa709a",
      hover: "#e95f8a",
    },
  };

  const colors = colorMap[color];

  return (
    <Card
      sx={{
        position: "relative",
        borderRadius: 3,
        boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: "0 15px 50px rgba(0,0,0,0.15)",
        },
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "visible",
      }}
    >
      {/* Plan Header */}
      <Box
        sx={{
          p: 3,
          pb: 1,
          textAlign: "center",
        }}
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          sx={{
            color: colors.solid,
            mb: 0.5,
          }}
        >
          {plan.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontSize: "0.75rem" }}
        >
          {billingCycle}
        </Typography>
      </Box>

      {/* Price Ribbon */}
      {price !== undefined && (
        <Box
          sx={{
            position: "relative",
            mx: 2,
            mb: 2,
            height: "60px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              background: colors.gradient,
              clipPath:
                "polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%)",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <Typography
              variant="h3"
              fontWeight="bold"
              sx={{
                color: "white",
                fontSize: { xs: "2rem", sm: "2.5rem" },
              }}
            >
              ${price}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Features List */}
      <CardContent sx={{ flexGrow: 1, pt: 2 }}>
        <List dense sx={{ px: 1 }}>
          {features.length > 0 ? (
            features.map((feature, index) => (
              <ListItem key={index} sx={{ py: 0.5, px: 0 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  {feature.included ? (
                    <CheckCircleIcon
                      sx={{ color: "#4caf50", fontSize: "1.2rem" }}
                    />
                  ) : (
                    <CancelIcon sx={{ color: "#f44336", fontSize: "1.2rem" }} />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={feature.name}
                  primaryTypographyProps={{
                    variant: "body2",
                    color: "text.secondary",
                    sx: {
                      textDecoration: feature.included
                        ? "none"
                        : "line-through",
                      opacity: feature.included ? 1 : 0.6,
                    },
                  }}
                />
              </ListItem>
            ))
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center", py: 2 }}
            >
              {plan.description ||
                t("plan-card-no-features", "No features listed")}
            </Typography>
          )}
        </List>
      </CardContent>

      {/* CTA Button */}
      <Box sx={{ p: 3, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={() => onSubscribe && onSubscribe(plan.planId)}
          sx={{
            background: colors.gradient,
            color: "white",
            py: 1.5,
            borderRadius: 2,
            fontWeight: "bold",
            fontSize: "0.875rem",
            "&:hover": {
              background: colors.hover,
              transform: "scale(1.02)",
            },
            transition: "all 0.3s ease",
          }}
        >
          {t("plan-card-order-now", "Order now")} &gt;
        </Button>
      </Box>

      {/* Popular Badge */}
      {isPopular && (
        <Box
          sx={{
            position: "absolute",
            top: -12,
            right: 20,
            background: colors.gradient,
            color: "white",
            px: 2,
            py: 0.5,
            borderRadius: 2,
            fontSize: "0.75rem",
            fontWeight: "bold",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          }}
        >
          {t("plan-card-popular", "Popular")}
        </Box>
      )}
    </Card>
  );
};

export default PlanCard;
