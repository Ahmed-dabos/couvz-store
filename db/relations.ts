import { relations } from "drizzle-orm/relations";
import {
  addresses,
  cartItemVariants,
  carts,
  collectionProducts,
  collections,
  orderItem,
  orderItemVariants,
  orders,
  productOptions,
  products,
  productVariants,
  profiles,
  stockMovements,
  usersInAuth,
  websiteMenus,
  websiteMenusLink,
} from "./schema";

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  usersInAuth: one(usersInAuth, {
    fields: [profiles.id],
    references: [usersInAuth.id],
  }),
  collections_updatedBy: many(collections, {
    relationName: "collections_updatedBy_profiles_id",
  }),
  collections_userId: many(collections, {
    relationName: "collections_userId_profiles_id",
  }),
}));

export const usersInAuthRelations = relations(usersInAuth, ({ many }) => ({
  profiles: many(profiles),
}));

export const collectionsRelations = relations(collections, ({ one, many }) => ({
  profile_updatedBy: one(profiles, {
    fields: [collections.updatedBy],
    references: [profiles.id],
    relationName: "collections_updatedBy_profiles_id",
  }),
  profile_userId: one(profiles, {
    fields: [collections.userId],
    references: [profiles.id],
    relationName: "collections_userId_profiles_id",
  }),
  collectionProducts: many(collectionProducts),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
    stockMovements: many(stockMovements),
  })
);

export const productsRelations = relations(products, ({ many }) => ({
  productVariants: many(productVariants),
  productOptions: many(productOptions),
  collectionProducts: many(collectionProducts),
  carts: many(carts),
  stockMovements: many(stockMovements),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  product: one(products, {
    fields: [carts.productId],
    references: [products.id],
  }),
  profile: one(profiles, {
    fields: [carts.userId],
    references: [profiles.id],
  }),
  variants: many(cartItemVariants),
}));

export const productOptionsRelations = relations(productOptions, ({ one }) => ({
  product: one(products, {
    fields: [productOptions.productId],
    references: [products.id],
  }),
}));

export const collectionProductsRelations = relations(
  collectionProducts,
  ({ one }) => ({
    collection: one(collections, {
      fields: [collectionProducts.collectionId],
      references: [collections.id],
    }),
    product: one(products, {
      fields: [collectionProducts.productId],
      references: [products.id],
    }),
  })
);

export const ordersRelations = relations(orders, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [orders.userId],
    references: [profiles.id],
  }),
  orderItems: many(orderItem),
  billing: one(addresses, {
    fields: [orders.billingId],
    references: [addresses.id],
  }),
  stockMovements: many(stockMovements),
}));

export const orderItemRelations = relations(orderItem, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItem.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItem.productId],
    references: [products.id],
  }),
  variants: many(orderItemVariants),
}));

export const orderItemVariantsRelations = relations(
  orderItemVariants,
  ({ one }) => ({
    orderItem: one(orderItem, {
      fields: [orderItemVariants.orderItemId],
      references: [orderItem.id],
    }),
    productVariant: one(productVariants, {
      fields: [orderItemVariants.variantId],
      references: [productVariants.id],
    }),
  })
);

export const cartItemVariantsRelations = relations(
  cartItemVariants,
  ({ one }) => ({
    cart: one(carts, {
      fields: [cartItemVariants.cartItemId],
      references: [carts.id],
    }),
    productVariant: one(productVariants, {
      fields: [cartItemVariants.variantId],
      references: [productVariants.id],
    }),
  })
);

export const websiteMenusLinkRelations = relations(
  websiteMenusLink,
  ({ one, many }) => ({
    websiteMenu: one(websiteMenus, {
      fields: [websiteMenusLink.menuId],
      references: [websiteMenus.id],
    }),
    parentWebsiteMenusLink: one(websiteMenusLink, {
      fields: [websiteMenusLink.parentId],
      references: [websiteMenusLink.id],
      relationName: "websiteMenusLink_parentId_websiteMenusLink_id",
    }),
    childrenWebsiteMenusLinks: many(websiteMenusLink, {
      relationName: "websiteMenusLink_parentId_websiteMenusLink_id",
    }),
  })
);

export const websiteMenusRelations = relations(websiteMenus, ({ many }) => ({
  links: many(websiteMenusLink),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  order: one(orders, {
    fields: [stockMovements.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
  productVariant: one(productVariants, {
    fields: [stockMovements.variantId],
    references: [productVariants.id],
  }),
}));
