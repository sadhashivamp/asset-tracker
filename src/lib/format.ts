import type { Currency } from "@/types/market";

export const formatPrice = (price: number, currency: Currency) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(price);

export const formatTime = (timestamp: number) =>
  new Intl.DateTimeFormat("en-US", { timeStyle: "medium" }).format(timestamp);
