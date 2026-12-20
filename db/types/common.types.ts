export type SeoType = {
  metaTitle?: string | null;
  metaDescription?: string | null;
  opengraph?: string | null;
  favicon?: string | null;
  keywords?: string[];
};

export interface ProductDiscount {
  enabled?: boolean;
  type: "percentage" | "fixed";
  value: number;
}
