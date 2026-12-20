import { type ClassValue, clsx } from "clsx";
import slugify from "slugify";
import { twMerge } from "tailwind-merge";
import { SUPABASE_PROJECT_ID } from "@/constants";
import type { ProductDiscount } from "@/db/types/common.types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPublicUrl(url: string, bucket?: string) {
  return `https://${SUPABASE_PROJECT_ID}.supabase.co/storage/v1/object/public/${
    bucket || "studio"
  }/${url}?format=avif&quality=${75}`;
}

export function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDate(iso: string | undefined | null) {
  if (!iso) {
    return "—";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return "—";
  }
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatLabel(label: string) {
  return label.charAt(0).toUpperCase() + label.slice(1).replaceAll("_", " ");
}

export function generateImageName(file: File, folderName: string): string {
  const lastDot = file.name.lastIndexOf(".");
  const ext = lastDot >= 0 ? file.name.slice(lastDot) : "";
  const baseName = lastDot >= 0 ? file.name.slice(0, lastDot) : file.name;
  return `${folderName}/${Date.now()}-${slugify(baseName)}${ext}`;
}

export async function validateImage(
  file: File,
  options: { validFormats: string[]; maxsize?: number }
): Promise<void> {
  const { validFormats, maxsize } = options;
  const allowed = validFormats.some((fmt) => {
    if (fmt.endsWith("/*")) {
      return file.type.startsWith(fmt.slice(0, -1));
    }
    return file.type === fmt;
  });
  if (!allowed) {
    throw new Error("This file type is not allowed.");
  }
  if (maxsize !== undefined && file.size > maxsize) {
    const mb = Math.round(maxsize / 1024 / 1024);
    throw new Error(`File is too large. Maximum size is ${mb} MB.`);
  }
}

export function escapeJsonString(str: string) {
  if (!str) return "";

  const cleaned = str
    .replace(/"/g, "") // Remove quotes
    .replace(/'/g, "") // Remove single quotes
    .replace(/\n/g, " ") // Replace newlines with spaces
    .replace(/\r/g, " ") // Replace carriage returns with spaces
    .replace(/\t/g, " ") // Replace tabs with spaces
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .trim(); // Remove leading/trailing whitespace

  return cleaned;
}

export function calculateProductPrice(
  price: number,
  discount?: ProductDiscount | null
): number {
  const numericPrice = Number(price);

  if (Number.isNaN(numericPrice)) return 0;

  if (!(discount?.enabled && discount?.value)) {
    return numericPrice;
  }

  if (discount.type === "fixed") {
    return Math.max(0, numericPrice - discount.value);
  }
  if (discount.type === "percentage") {
    const discountAmount = (numericPrice * discount.value) / 100;
    return Math.max(0, numericPrice - discountAmount);
  }

  return numericPrice;
}

export const calculateDiscountPercentage = (
  originalPrice: number,
  discount?: ProductDiscount
): number | null => {
  if (!(discount?.enabled && discount?.value)) return null;

  if (discount.type === "percentage") {
    return discount.value;
  }

  const percentage = (discount.value / originalPrice) * 100;
  return Math.round(percentage);
};

/**
 * Generates page numbers for pagination with ellipsis
 * @param currentPage - Current page number (1-based)
 * @param totalPages - Total number of pages
 * @returns Array of page numbers and ellipsis strings
 *
 * Examples:
 * - Small dataset (≤5 pages): [1, 2, 3, 4, 5]
 * - Near beginning: [1, 2, 3, 4, '...', 10]
 * - In middle: [1, '...', 4, 5, 6, '...', 10]
 * - Near end: [1, '...', 7, 8, 9, 10]
 */
export function getPageNumbers(currentPage: number, totalPages: number) {
  const maxVisiblePages = 5; // Maximum number of page buttons to show
  const rangeWithDots: (number | string)[] = [];

  if (totalPages <= maxVisiblePages) {
    // If total pages is 5 or less, show all pages
    for (let i = 1; i <= totalPages; i++) {
      rangeWithDots.push(i);
    }
  } else {
    // Always show first page
    rangeWithDots.push(1);

    if (currentPage <= 3) {
      // Near the beginning: [1] [2] [3] [4] ... [10]
      for (let i = 2; i <= 4; i++) {
        rangeWithDots.push(i);
      }
      rangeWithDots.push("...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      // Near the end: [1] ... [7] [8] [9] [10]
      rangeWithDots.push("...");
      for (let i = totalPages - 3; i <= totalPages; i++) {
        rangeWithDots.push(i);
      }
    } else {
      // In the middle: [1] ... [4] [5] [6] ... [10]
      rangeWithDots.push("...");
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        rangeWithDots.push(i);
      }
      rangeWithDots.push("...", totalPages);
    }
  }

  return rangeWithDots;
}
