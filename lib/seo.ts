export function htmlToText(html: string) {
  if (!html) return "";

  return (
    html
      // Remove script and style tags with their content
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
      // Remove HTML comments
      .replace(/<!--[\s\S]*?-->/g, "")
      // Remove all HTML tags
      .replace(/<\/?[^>]+(>|$)/g, "")
      // Decode common HTML entities
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/"/g, "'")
      // Clean up whitespace
      .replace(/\n/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}
export function htmlToMetaDescription(html: string, maxLength = 160): string {
  const text = htmlToText(html);

  if (text.length <= maxLength) return text;

  // Truncate at word boundary
  const truncated = text.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");

  if (lastSpace > maxLength * 0.8) {
    return `${truncated.substring(0, lastSpace)}...`;
  }

  return `${truncated}...`;
}
