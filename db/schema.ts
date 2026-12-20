import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgPolicy,
  pgSchema,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import {
  FULFILLMENT_STATUSES,
  ORDER_STATUSES,
  POPUP_DESIGN_TYPES,
  PUBLICATION_STATUS,
  STOCK_MOVEMENT_REASONS,
  WEBSITE_MENU_TYPES,
} from "./constants";
import type { ProductDiscount, SeoType } from "./types/common.types";

export const publicationStatus = pgEnum(
  "publication_status",
  PUBLICATION_STATUS
);
export const orderStatus = pgEnum("order_status", ORDER_STATUSES);

export const fulfillmentStatus = pgEnum(
  "fulfillment_status",
  FULFILLMENT_STATUSES
);

export const stockMovementReason = pgEnum(
  "stock_movement_reason",
  STOCK_MOVEMENT_REASONS
);

export const addressType = pgEnum("address_type", [
  "shipping",
  "billing",
  "both",
]);

export const websiteMenuType = pgEnum("website_menu_type", WEBSITE_MENU_TYPES);

export const returnRequestReason = pgEnum("return_request_reason", [
  "damaged",
  "wrong_item",
  "not_as_described",
  "changed_mind",
  "missing_parts",
  "other",
]);
export const returnRequestStatus = pgEnum("return_request_status", [
  "pending",
  "approved",
  "rejected",
  "completed",
  "canceled",
]);
export const returnRequestType = pgEnum("return_request_type", [
  "return",
  "exchange",
]);

export const popupDesignType = pgEnum("popup_design_type", POPUP_DESIGN_TYPES);

export const bannerPosition = pgEnum("banner_position", ["top", "bottom"]);
export const auth = pgSchema("auth");

export const usersInAuth = auth.table(
  "users",
  {
    instanceId: uuid("instance_id"),
    id: uuid().primaryKey().notNull(),
    aud: varchar({ length: 255 }),
    role: varchar({ length: 255 }),
    email: varchar({ length: 255 }),
    encryptedPassword: varchar("encrypted_password", { length: 255 }),
    emailConfirmedAt: timestamp("email_confirmed_at", {
      withTimezone: true,
      mode: "string",
    }),
    invitedAt: timestamp("invited_at", { withTimezone: true, mode: "string" }),
    confirmationToken: varchar("confirmation_token", { length: 255 }),
    confirmationSentAt: timestamp("confirmation_sent_at", {
      withTimezone: true,
      mode: "string",
    }),
    recoveryToken: varchar("recovery_token", { length: 255 }),
    recoverySentAt: timestamp("recovery_sent_at", {
      withTimezone: true,
      mode: "string",
    }),
    emailChangeTokenNew: varchar("email_change_token_new", { length: 255 }),
    emailChange: varchar("email_change", { length: 255 }),
    emailChangeSentAt: timestamp("email_change_sent_at", {
      withTimezone: true,
      mode: "string",
    }),
    lastSignInAt: timestamp("last_sign_in_at", {
      withTimezone: true,
      mode: "string",
    }),
    rawAppMetaData: jsonb("raw_app_meta_data"),
    rawUserMetaData: jsonb("raw_user_meta_data"),
    isSuperAdmin: boolean("is_super_admin"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }),
    phone: text().default(sql`NULL`),
    phoneConfirmedAt: timestamp("phone_confirmed_at", {
      withTimezone: true,
      mode: "string",
    }),
    phoneChange: text("phone_change").default(""),
    phoneChangeToken: varchar("phone_change_token", { length: 255 }).default(
      ""
    ),
    phoneChangeSentAt: timestamp("phone_change_sent_at", {
      withTimezone: true,
      mode: "string",
    }),
    confirmedAt: timestamp("confirmed_at", {
      withTimezone: true,
      mode: "string",
    }).generatedAlwaysAs(sql`LEAST(email_confirmed_at, phone_confirmed_at)`),
    emailChangeTokenCurrent: varchar("email_change_token_current", {
      length: 255,
    }).default(""),
    emailChangeConfirmStatus: smallint("email_change_confirm_status").default(
      0
    ),
    bannedUntil: timestamp("banned_until", {
      withTimezone: true,
      mode: "string",
    }),
    reauthenticationToken: varchar("reauthentication_token", {
      length: 255,
    }).default(""),
    reauthenticationSentAt: timestamp("reauthentication_sent_at", {
      withTimezone: true,
      mode: "string",
    }),
    isSsoUser: boolean("is_sso_user").default(false).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
    isAnonymous: boolean("is_anonymous").default(false).notNull(),
  },
  (table) => [
    uniqueIndex("confirmation_token_idx")
      .using("btree", table.confirmationToken.asc().nullsLast().op("text_ops"))
      .where(sql`((confirmation_token)::text !~ '^[0-9 ]*$'::text)`),
    uniqueIndex("email_change_token_current_idx")
      .using(
        "btree",
        table.emailChangeTokenCurrent.asc().nullsLast().op("text_ops")
      )
      .where(sql`((email_change_token_current)::text !~ '^[0-9 ]*$'::text)`),
    uniqueIndex("email_change_token_new_idx")
      .using(
        "btree",
        table.emailChangeTokenNew.asc().nullsLast().op("text_ops")
      )
      .where(sql`((email_change_token_new)::text !~ '^[0-9 ]*$'::text)`),
    uniqueIndex("reauthentication_token_idx")
      .using(
        "btree",
        table.reauthenticationToken.asc().nullsLast().op("text_ops")
      )
      .where(sql`((reauthentication_token)::text !~ '^[0-9 ]*$'::text)`),
    uniqueIndex("recovery_token_idx")
      .using("btree", table.recoveryToken.asc().nullsLast().op("text_ops"))
      .where(sql`((recovery_token)::text !~ '^[0-9 ]*$'::text)`),
    uniqueIndex("users_email_partial_key")
      .using("btree", table.email.asc().nullsLast().op("text_ops"))
      .where(sql`(is_sso_user = false)`),
    index("users_instance_id_email_idx").using(
      "btree",
      sql`instance_id`,
      sql`null`
    ),
    index("users_instance_id_idx").using(
      "btree",
      table.instanceId.asc().nullsLast().op("uuid_ops")
    ),
    index("users_is_anonymous_idx").using(
      "btree",
      table.isAnonymous.asc().nullsLast().op("bool_ops")
    ),
    unique("users_phone_key").on(table.phone),
    check(
      "users_email_change_confirm_status_check",
      sql`(email_change_confirm_status >= 0) AND (email_change_confirm_status <= 2)`
    ),
  ]
);

export const profiles = pgTable(
  "profiles",
  {
    id: uuid().primaryKey().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }),
    fullName: text("full_name"),
    email: text(),
    avatarUrl: text("avatar_url"),
  },
  (table) => [
    foreignKey({
      columns: [table.id],
      foreignColumns: [usersInAuth.id],
      name: "profiles_id_fkey",
    }).onDelete("cascade"),
    unique("profiles_email_unique").on(table.email),
    pgPolicy("Users can update own profile.", {
      as: "permissive",
      for: "update",
      to: ["public"],
      using: sql`(( SELECT auth.uid() AS uid) = id)`,
    }),
    pgPolicy("Users can insert their own profile.", {
      as: "permissive",
      for: "insert",
      to: ["public"],
    }),
    pgPolicy("Public profiles are viewable by everyone.", {
      as: "permissive",
      for: "select",
      to: ["public"],
    }),
  ]
);

export const collections = pgTable(
  "collections",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }),
    name: varchar().notNull(),
    slug: varchar().notNull(),
    description: text(),
    seo: jsonb().$type<SeoType>(),
    image: jsonb(),
    userId: uuid("user_id"),
    updatedBy: uuid("updated_by"),
  },
  (table) => [
    foreignKey({
      columns: [table.updatedBy],
      foreignColumns: [profiles.id],
      name: "collections_updated_by_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [profiles.id],
      name: "collections_user_id_fkey",
    }).onDelete("set null"),
    unique("collections_slug_unique").on(table.slug),
  ]
);

export const products = pgTable(
  "products",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    name: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 255 }).notNull(),
    description: text(),
    excerpt: text(),
    price: numeric({ precision: 10, scale: 2 }).notNull(),
    comparePrice: numeric("compare_price", { precision: 10, scale: 2 }),
    costPrice: numeric("cost_price", { precision: 10, scale: 2 }),
    sku: varchar({ length: 100 }),
    barcode: varchar({ length: 100 }),
    stock: integer().default(0).notNull(),
    lowStockThreshold: integer("low_stock_threshold").default(5),
    status: publicationStatus("status").default("published").notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    images: jsonb().$type<string[]>(),
    seo: jsonb().$type<SeoType>(),
    discount: jsonb("discount").$type<ProductDiscount>(),
    metadata: jsonb(),
  },
  (table) => [
    index("idx_products_price").using(
      "btree",
      table.price.asc().nullsLast().op("numeric_ops")
    ),
    index("idx_products_publication_status").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops")
    ),
    index("idx_products_slug").using(
      "btree",
      table.slug.asc().nullsLast().op("text_ops")
    ),
    unique("products_slug_key").on(table.slug),
    unique("products_sku_key").on(table.sku),
  ]
);
export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    productId: uuid("product_id").notNull(),
    title: varchar().notNull(),
    price: numeric({ precision: 10, scale: 2 }).notNull(),
    stock: integer(),
    sku: varchar(),
    imageUrl: varchar("image_url"),
    position: integer().default(1),
    option1: varchar(),
    option2: varchar(),
    option3: varchar(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow(),
    barcode: varchar(),
    discountPrice: numeric("discount_price").default("0").notNull(),
    lowStockThreshold: smallint("low_stock_threshold")
      .default(sql`'0'`)
      .notNull(),
    purchaseCount: integer("purchase_count").default(0).notNull(),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    maxPerOrder: integer("max_per_order"),
  },
  (table) => [
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "product_variants_product_id_fkey",
    }).onDelete("cascade"),
    unique("product_variants_sku_key").on(table.sku),
  ]
);

export const productOptions = pgTable(
  "product_options",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    productId: uuid("product_id").notNull(),
    name: varchar({ length: 100 }).notNull(),
    values: jsonb().notNull().$type<string[]>(),
    position: integer().default(0).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "product_options_product_id_fkey",
    }).onDelete("cascade"),
  ]
);

export const collectionProducts = pgTable(
  "collection_products",
  {
    collectionId: uuid("collection_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    productId: uuid("product_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.collectionId],
      foreignColumns: [collections.id],
      name: "collection_products_collection_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "collection_products_product_id_fkey1",
    }).onDelete("cascade"),
    primaryKey({
      columns: [table.collectionId, table.productId],
      name: "collection_products_pkey",
    }),
  ]
);

export const carts = pgTable(
  "carts",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    productId: uuid("product_id").notNull(),
    userId: uuid("user_id"),
    sessionId: uuid("session_id"),
    couponId: uuid("coupon_id"),
    isNotified: boolean("is_notified").default(false),
    quantity: integer().default(1).notNull(),
    metadata: jsonb(),
  },
  (table) => [
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "cart_item_product_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [profiles.id],
      name: "cart_item_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ]
);

export const cartItemVariants = pgTable(
  "cart_item_variants",
  {
    variantId: uuid("variant_id").notNull(),
    cartItemId: uuid("cart_item_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.cartItemId],
      foreignColumns: [carts.id],
      name: "cart_item_variants_cart_item_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.variantId],
      foreignColumns: [productVariants.id],
      name: "cart_item_variants_variant_id_fkey",
    }).onDelete("cascade"),
    primaryKey({
      columns: [table.variantId, table.cartItemId],
      name: "cart_item_variants_pkey",
    }),
  ]
);

export const orders = pgTable(
  "orders",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    userId: uuid("user_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    total: numeric().default("0").notNull(),
    subtotal: numeric().default("0").notNull(),
    status: orderStatus().default("pending"),
    metadata: jsonb(),
    billingId: uuid("billing_id").notNull(),
    orderNumber: integer("order_number").generatedByDefaultAsIdentity({
      name: "orders_order_number_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 2147483647,
      cache: 1,
    }),
    shippingTotal: numeric("shipping_total").default("70").notNull(),
    taxTotal: numeric("tax_total").default("0").notNull(),
    fulfillmentStatus: fulfillmentStatus("fulfillment_status")
      .default("pending")
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.billingId],
      foreignColumns: [addresses.id],
      name: "orders_billing_id_fkey",
    }),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [profiles.id],
      name: "orders_user_id_fkey",
    }),
    unique("orders_order_number_key").on(table.orderNumber),
  ]
);
export const orderItem = pgTable(
  "order_item",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    productId: uuid("product_id").notNull(),
    orderId: uuid("order_id").notNull(),
    amount: real().default(sql`'0'`).notNull(),
    quantity: integer().default(1).notNull(),
    metadata: jsonb(),
  },
  (table) => [
    foreignKey({
      columns: [table.orderId],
      foreignColumns: [orders.id],
      name: "order_item_order_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "order_item_product_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ]
);

export const orderItemVariants = pgTable(
  "order_item_variants",
  {
    variantId: uuid("variant_id").notNull(),
    orderItemId: uuid("order_item_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.orderItemId],
      foreignColumns: [orderItem.id],
      name: "order_item_variants_order_item_id_fkey",
    }),
    foreignKey({
      columns: [table.variantId],
      foreignColumns: [productVariants.id],
      name: "order_item_variants_variant_id_fkey",
    }),
    primaryKey({
      columns: [table.variantId, table.orderItemId],
      name: "order_item_variants_pkey",
    }),
  ]
);

export const pages = pgTable(
  "pages",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow(),
    name: text().notNull(),
    slug: text().notNull(),
    image: text(),
    body: text(),
    seo: jsonb().$type<SeoType>(),
    status: publicationStatus().default("published").notNull(),
    userId: uuid("user_id").notNull(),
    parentId: uuid("parent_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "pages_parent_id_fkey",
    }),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [profiles.id],
      name: "pages_user_id_fkey",
    }),
    unique("pages_slug_key").on(table.slug),
  ]
);

export const websiteMenus = pgTable("website_menus", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
    mode: "string",
  }).defaultNow(),
  type: websiteMenuType().default("header").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  metadata: jsonb(),
});

export const websiteMenusLink = pgTable(
  "website_menus_link",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    menuId: uuid("menu_id").notNull(),
    parentId: uuid("parent_id"),
    name: text().notNull(),
    url: text().notNull(),
    isVisible: boolean("is_visible").default(true).notNull(),
    newTab: boolean("new_tab").default(false).notNull(),
    order: smallint().default(sql`'0'`).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.menuId],
      foreignColumns: [websiteMenus.id],
      name: "website_menus_link_menu_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "website_menus_link_parent_id_fkey",
    }).onDelete("set null"),
  ]
);

export const mediaFolders = pgTable(
  "media_folders",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    name: varchar().notNull(),
    slug: varchar().notNull(),
    parentFolderId: uuid("parent_folder_id"),
    description: text(),
  },
  (table) => [
    foreignKey({
      columns: [table.parentFolderId],
      foreignColumns: [table.id],
      name: "media_folders_parent_folder_id_fkey",
    }).onDelete("set null"),
  ]
);

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    folderId: uuid("folder_id"),
    name: varchar().notNull(),
    originalName: varchar("original_name").notNull(),
    description: text(),
    altText: text("alt_text"),
    filePath: text("file_path").notNull(),
    fileUrl: text("file_url").notNull(),
    bucketName: varchar("bucket_name").default("assets").notNull(),
    fileSize: numeric("file_size").notNull(),
    mimeType: varchar("mime_type").notNull(),
    fileExtension: varchar("file_extension").notNull(),
    metadata: jsonb(),
    deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    foreignKey({
      columns: [table.folderId],
      foreignColumns: [mediaFolders.id],
      name: "media_assets_folder_id_fkey",
    }).onDelete("set null"),
  ]
);

export const addresses = pgTable(
  "addresses",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: uuid("user_id"),
    firstName: varchar("first_name").notNull(),
    lastName: varchar("last_name").notNull(),
    phone: varchar().notNull(),
    addressLine1: text("address_line_1").notNull(),
    addressLine2: text("address_line_2"),
    country: varchar({ length: 2 }).notNull(),
    city: varchar().notNull(),
    state: varchar().notNull(),
    postalCode: varchar("postal_code").notNull(),
    placeId: varchar("place_id"),
    formattedAddress: text("formatted_address"),
    type: addressType().default("both").notNull(),
    notes: text(),
    isDefault: boolean("is_default").default(false).notNull(),
    lng: numeric(),
    lat: numeric(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [profiles.id],
      name: "user_addresses_user_id_fkey",
    }).onDelete("cascade"),
  ]
);

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    productId: uuid("product_id").notNull(),
    variantId: uuid("variant_id"),
    orderId: uuid("order_id"),
    reason: stockMovementReason().notNull(),
    delta: integer().notNull(),
    stockBefore: integer("stock_before").notNull(),
    stockAfter: integer("stock_after").notNull(),
    note: text(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_stock_movements_created_at").using(
      "btree",
      table.createdAt.desc().nullsFirst().op("timestamptz_ops")
    ),
    index("idx_stock_movements_order_id").using(
      "btree",
      table.orderId.asc().nullsLast().op("uuid_ops")
    ),
    index("idx_stock_movements_product_id").using(
      "btree",
      table.productId.asc().nullsLast().op("uuid_ops")
    ),
    index("idx_stock_movements_variant_id").using(
      "btree",
      table.variantId.asc().nullsLast().op("uuid_ops")
    ),
    foreignKey({
      columns: [table.orderId],
      foreignColumns: [orders.id],
      name: "stock_movements_order_id_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.productId],
      foreignColumns: [products.id],
      name: "stock_movements_product_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.variantId],
      foreignColumns: [productVariants.id],
      name: "stock_movements_variant_id_fkey",
    }).onDelete("cascade"),
  ]
);

export const returnRequests = pgTable(
  "return_requests",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    orderNumber: integer("order_number").notNull(),
    orderId: uuid("order_id"),
    type: returnRequestType().notNull(),
    reason: returnRequestReason().notNull(),
    status: returnRequestStatus().default("pending").notNull(),
    customerName: varchar("customer_name", { length: 255 }).notNull(),
    customerEmail: varchar("customer_email", { length: 255 }).notNull(),
    customerNote: text("customer_note"),
    images: jsonb().default([]),
    adminNote: text("admin_note"),
    refundAmount: numeric("refund_amount", { precision: 10, scale: 2 }),
    resolvedAt: timestamp("resolved_at", {
      withTimezone: true,
      mode: "string",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_return_requests_created_at").using(
      "btree",
      table.createdAt.desc().nullsFirst().op("timestamptz_ops")
    ),
    index("idx_return_requests_order_id").using(
      "btree",
      table.orderId.asc().nullsLast().op("uuid_ops")
    ),
    index("idx_return_requests_order_number").using(
      "btree",
      table.orderNumber.asc().nullsLast().op("int4_ops")
    ),
    index("idx_return_requests_status").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops")
    ),
    foreignKey({
      columns: [table.orderId],
      foreignColumns: [orders.id],
      name: "return_requests_order_id_fkey",
    }).onDelete("set null"),
  ]
);

export const platformBanners = pgTable(
  "platform_banners",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    content: text().notNull(),
    icon: text(),
    linkUrl: text("link_url"),
    backgroundColor: varchar("background_color", { length: 7 }).default(
      "#7B57FC"
    ),
    textColor: varchar("text_color", { length: 7 }).default("#FFFFFF"),
    position: bannerPosition().default("top").notNull(),
    isDismissible: boolean("is_dismissible").default(false),
    displayOrder: smallint("display_order").default(0),
    status: publicationStatus().default("published").notNull(),
    startDate: timestamp("start_date", { withTimezone: true, mode: "string" }),
    endDate: timestamp("end_date", { withTimezone: true, mode: "string" }),
    createdBy: uuid("created_by"),
    updatedBy: uuid("updated_by"),
  },
  (table) => [
    index("idx_platform_banners_status").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops")
    ),
    foreignKey({
      columns: [table.createdBy],
      foreignColumns: [profiles.id],
      name: "platform_banners_created_by_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.updatedBy],
      foreignColumns: [profiles.id],
      name: "platform_banners_updated_by_fkey",
    }).onDelete("set null"),
  ]
);

export const platformPopups = pgTable(
  "platform_popups",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    title: varchar({ length: 255 }).notNull(),
    content: text().notNull(),
    designType: popupDesignType("design_type").default("vertical").notNull(),
    image: text(),
    button: jsonb().$type<{
      text?: string;
      url?: string;
    }>(),
    styles: jsonb()
      .$type<{
        textColor?: string;
        buttonColor?: string;
        backgroundColor?: string;
        buttonTextColor?: string;
      }>()
      .default({
        textColor: "#000000",
        buttonColor: "#7B57FC",
        backgroundColor: "#FFFFFF",
        buttonTextColor: "#FFFFFF",
      })
      .notNull(),
    displayDelay: smallint("display_delay").default(3).notNull(),
    displayFrequency: varchar("display_frequency", { length: 50 }).default(
      "once_per_session"
    ),
    status: publicationStatus().default("published").notNull(),
    startDate: timestamp("start_date", { withTimezone: true, mode: "string" }),
    endDate: timestamp("end_date", { withTimezone: true, mode: "string" }),
    impressions: integer().default(0),
    clicks: integer().default(0),
    createdBy: uuid("created_by"),
    updatedBy: uuid("updated_by"),
    metadata: jsonb(),
  },
  (table) => [
    index("idx_platform_popups_status").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops")
    ),
    foreignKey({
      columns: [table.createdBy],
      foreignColumns: [profiles.id],
      name: "platform_popups_created_by_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.updatedBy],
      foreignColumns: [profiles.id],
      name: "platform_popups_updated_by_fkey",
    }).onDelete("set null"),
  ]
);
