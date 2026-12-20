import type { Product } from "@/lib/dummy-data";
import { PRODUCTS } from "@/lib/dummy-data";

export type CartItem = {
  product: Product;
  quantity: number;
};

export const DUMMY_CART_ITEMS: CartItem[] = [
  { product: PRODUCTS[0], quantity: 1 },
  { product: PRODUCTS[4], quantity: 2 },
  { product: PRODUCTS[6], quantity: 1 },
];

export const SHIPPING_OPTIONS = [
  { value: "standard", label: "Standard Delivery (3–5 days)", price: 0 },
  { value: "express", label: "Express Delivery (1–2 days)", price: 15 },
] as const;
