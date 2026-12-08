export {};

declare global {
  interface Window {
    Android?: {
      ouvrirApplicationNative: () => void;
    };
  }
}