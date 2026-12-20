import * as cheerio from "cheerio";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export async function processBlogToc(htmlContent: string): Promise<{
  html: string;
  toc: TocItem[];
}> {
  const $ = cheerio.load(htmlContent);

  const toc: TocItem[] = [];
  const existingSlugs = new Set<string>();

  $("h2").each((idx, element) => {
    const $el = $(element);
    const text = $el.text().trim();

    if (!text) return; // Skip empty headings

    const level = Number.parseInt(element.tagName.charAt(1), 10);

    // Generate URL-friendly slug
    const slug = `heading-${level}-${idx}`;

    // Ensure uniqueness
    let uniqueSlug = slug;
    let counter = 1;
    while (existingSlugs.has(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter}`;
      counter++;
    }
    existingSlugs.add(uniqueSlug);

    $el.attr("id", uniqueSlug);

    toc.push({
      id: uniqueSlug,
      text,
      level,
    });
  });

  // Extract only the body content without the HTML wrapper
  const bodyContent = $("body").html() || $.html();

  return {
    html: bodyContent,
    toc,
  };
}
