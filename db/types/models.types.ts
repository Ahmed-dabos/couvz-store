import type {
  cartItemVariants,
  carts,
  collections,
  pages,
  platformBanners,
  platformPopups,
  productOptions,
  products,
  productVariants,
  websiteMenusLink,
} from "../schema";

export type Product = typeof products.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
export type ProductOption = typeof productOptions.$inferSelect;
export type SingleProduct = Product & {
  productVariants?: ProductVariant[];
  productOptions?: ProductOption[];
};

export type Collection = typeof collections.$inferSelect;
export type CollectionInsert = typeof collections.$inferInsert;

export type CartOrder = {
  orderId: string;
  userId: string;
  productId: string;
  createdAt: string;
};

export type CartItemVariant = typeof cartItemVariants.$inferSelect;

export type CartItem = typeof carts.$inferSelect & {
  product: Pick<
    Product,
    "id" | "name" | "slug" | "images" | "price" | "stock" | "discount"
  >;
  variants?: (typeof cartItemVariants.$inferSelect & {
    productVariant: Pick<
      typeof productVariants.$inferSelect,
      "id" | "price" | "title" | "stock"
    > | null;
  })[];
};

export type MenuLink = typeof websiteMenusLink.$inferSelect;

export type Page = typeof pages.$inferSelect;

export type PlatformPopup = typeof platformPopups.$inferSelect;
export type PlatformBanner = typeof platformBanners.$inferSelect;
