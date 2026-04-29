/* eslint-disable @typescript-eslint/no-explicit-any */

export type ExportFormat = "csv" | "xlsx" | "pdf" | "json";

export interface ExportColumn<T = any> {
  key: keyof T | string;
  label: string;
  formatter?: (value: any, row: T) => string | number;
}

export interface ExportDataProps<T = any> {
  data: T[];
  columns: ExportColumn<T>[];
  /**
   * When set, export loads this dataset instead of `data` (e.g. full server result
   * while `data` is only the current table page).
   */
  fetchDataForExport?: () => Promise<T[]>;
  /** Shown when `fetchDataForExport` is set; use for i18n (falls back to a default English string). */
  fullDatasetExportHint?: string;
  filename?: string;
  title?: string;
  buttonVariant?: "contained" | "outlined" | "text";
  buttonText?: string;
  formats?: ExportFormat[];
  onExportStart?: () => void;
  onExportComplete?: (format: ExportFormat, recordCount?: number) => void;
  onExportError?: (error: Error) => void;
}
