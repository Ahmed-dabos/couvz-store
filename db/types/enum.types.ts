import type {
  fulfillmentStatus,
  orderStatus,
  publicationStatus,
} from "../schema";

export type PublicationStatus =
  (typeof publicationStatus)["enumValues"][number];

export type OrderStatus = (typeof orderStatus)["enumValues"][number];

export type FulfillmentStatus =
  (typeof fulfillmentStatus)["enumValues"][number];
