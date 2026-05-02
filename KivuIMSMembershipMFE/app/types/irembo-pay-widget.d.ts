export {};

declare global {
  interface Window {
    IremboPay?: {
      initiate: (opts: {
        publicKey: string;
        invoiceNumber: string;
        locale: string;
        /** Per Irembo docs: called when payment completes or fails. */
        callback: (err: unknown, resp?: unknown) => void;
      }) => void;
      locale: {
        EN: string;
        FR?: string;
        RW?: string;
        [key: string]: string | undefined;
      };
      closeModal?: () => void;
    };
  }
}
