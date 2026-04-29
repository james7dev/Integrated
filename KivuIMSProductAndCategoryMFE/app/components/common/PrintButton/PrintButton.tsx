import React from "react";
import { Button, ButtonProps } from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import { useReactToPrint } from "react-to-print";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";

interface PrintButtonProps extends Omit<ButtonProps, "onClick"> {
  targetRef: React.RefObject<HTMLElement | HTMLDivElement | null>;
  title?: string;
  label?: string;
  showIcon?: boolean;
}

const PrintButton: React.FC<PrintButtonProps> = ({
  targetRef,
  title,
  label,
  showIcon = true,
  sx,
  ...props
}) => {
  const { t } = useKivunovaTranslation();
  const displayLabel = label ?? t("print-button-label", "Print");

  const handlePrint = useReactToPrint({
    contentRef: targetRef,
    documentTitle: title
  });

  return (
    <Button
      variant="contained"
      startIcon={showIcon ? <PrintIcon /> : undefined}
      onClick={handlePrint}
      sx={{
        backgroundColor: BRAND_COLOR,
        "&:hover": { backgroundColor: BRAND_HOVER },
        textTransform: "none",
        ...sx
      }}
      {...props}
    >
      {displayLabel}
    </Button>
  );
};

export default PrintButton;
