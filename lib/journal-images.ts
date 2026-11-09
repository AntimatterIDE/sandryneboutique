export interface MarkdownImage {
  alt: string;
  url: string;
  start: number;
  end: number;
}

const IMAGE_PATTERN = /!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g;

export function findMarkdownImages(content: string): MarkdownImage[] {
  return [...content.matchAll(IMAGE_PATTERN)].map((match) => {
    const start = match.index ?? 0;
    return {
      alt: match[1] ?? "",
      url: match[2] ?? "",
      start,
      end: start + match[0].length,
    };
  });
}

export function markdownImage(alt: string, url: string): string {
  const safeAlt = alt.replace(/[\[\]]/g, "").trim();
  return `![${safeAlt}](${url})`;
}

export function insertMarkdownImage(
  content: string,
  alt: string,
  url: string,
  selection: { start: number; end: number } | null
): string {
  const snippet = markdownImage(alt, url);
  const start = Math.max(0, Math.min(selection?.start ?? content.length, content.length));
  const end = Math.max(start, Math.min(selection?.end ?? start, content.length));
  const before = content.slice(0, start);
  const after = content.slice(end);
  const lead =
    before.length === 0 || before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";
  const trail =
    after.length === 0 ? "\n" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
  return `${before}${lead}${snippet}${trail}${after}`;
}

export function replaceMarkdownImage(
  content: string,
  image: MarkdownImage,
  next: { alt?: string; url?: string }
): string {
  const replacement = markdownImage(next.alt ?? image.alt, next.url ?? image.url);
  return content.slice(0, image.start) + replacement + content.slice(image.end);
}

export function removeMarkdownImage(content: string, image: MarkdownImage): string {
  return (content.slice(0, image.start) + content.slice(image.end)).replace(/\n{3,}/g, "\n\n");
}
