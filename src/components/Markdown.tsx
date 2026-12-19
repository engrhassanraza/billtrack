import type { ReactNode } from "react";

/** Tiny, dependency-free renderer for chat replies: paragraphs, "-"/"*" bullets, "1." lists, **bold**. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-semibold text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part.replace(/\*\*/g, "")
    )
  );
}

export function stripMarkdown(src: string) {
  return src
    .replace(/\*\*/g, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*#+\s*/gm, "")
    .trim();
}

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={blocks.length} className={`my-1.5 space-y-1 ps-5 ${list.ordered ? "list-decimal" : "list-disc"} marker:text-brand`}>
        {list.items.map((it, i) => (
          <li key={i} className="ps-0.5">
            {inline(it)}
          </li>
        ))}
      </Tag>
    );
    list = null;
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const num = line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || num) {
      const ordered = !!num;
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet ?? num)![1]);
      continue;
    }
    flush();
    if (!line) continue;
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    blocks.push(
      <p key={blocks.length} className={`my-1.5 first:mt-0 ${heading ? "font-semibold text-ink" : ""}`}>
        {inline(heading ? heading[1] : line)}
      </p>
    );
  }
  flush();
  return <div className={`[&>*:last-child]:mb-0 ${className}`}>{blocks}</div>;
}
