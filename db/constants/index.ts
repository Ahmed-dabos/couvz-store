export const PUBLICATION_STATUS = ["published", "archived", "draft"] as const;

export const WEBSITE_MENU_TYPES = ["header", "footer", "mobile"] as const;

export const FULFILLMENT_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "ready",
  "shipped",
  "delivered",
  "canceled",
  "returned",
  "fulfilled",
] as const;

export const ORDER_STATUSES = [
  "pending",
  "pending_payment",
  "captured",
  "completed",
  "canceled",
  "refunded",
] as const;

export const PUBLICATION_STATUSES = ["published", "archived", "draft"] as const;

export const STOCK_MOVEMENT_REASONS = [
  "order_confirmed",
  "order_returned",
  "manual_adjustment",
] as const;

export const POPUP_DESIGN_TYPES = [
  "vertical",
  "horizontal",
  "text_only",
] as const;
