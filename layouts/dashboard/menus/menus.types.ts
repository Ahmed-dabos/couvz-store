export type MenuType = "header" | "footer";

export type MenuItem = {
  id: string;
  name: string;
  url: string;
  urlType: "internalPage" | "externalPage";
  order: number;
  isVisible: boolean;
  newTab: boolean;
  parentId: string | null;
  children?: MenuItem[];
};

export type InternalPage = {
  id: string;
  name: string;
  slug: string;
};

export type InternalPages = InternalPage[];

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
