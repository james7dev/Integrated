import type { SxProps, Theme } from "@mui/material";

export interface PendingConfirm {
  productItemId: string;
  productName: string;
  remainingQuantity: number;
  unit: string;
  isMeasurement: boolean;
  measureType?: string;
}

export interface OrderBarcodeScannerProps {
  orderId: string;
  orderStatus: string;
  onOrderUpdated?: (order: unknown) => void;
  onRefetch?: () => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
  sx?: SxProps<Theme>;
}
