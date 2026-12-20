export type View = "root" | "pages" | "products" | "collections" | "blogs";

export type LinkTarget = {
  id: string;
  label: string;
  url: string;
};
export type LinkTargets = {
  pages: LinkTarget[];
  products: LinkTarget[];
  collections: LinkTarget[];
  // blogs: LinkTarget[];
};
