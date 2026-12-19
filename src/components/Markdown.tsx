import type { ReactNode } from "react";

/**
 * Renders clean chat / letter text. The model is told to send NO markdown symbols, so emphasis
 * is added here: rupee amounts are bold, and so is a "Subject:" line. Any stray ** is hidden.
 */
const MONEY = /(Rs\.\s?-?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?\s?روپے)/g;

function inline(text: string): ReactNode[] {
  return text
    .replace(/\*\*|__|`/g, "")
    .split(MONEY)
    .map((part, i) =>
      i % 2 === 1 ? (
        <strong key={i} className="font-semibold text-ink">
          {part}
        </strong>
      ) : (
        part
      )
    );
}

export function stripMarkdown(src: string) {
  return src
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*#+\s*/gm, "")
    .trim();
}

const SUBJECT = /^(subject|موضوع)\s*[:：]/i;

export function Markdown({ text, className = "" }: { text: string; className?: string }) {
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (!items.length) return;
    blocks.push(
      <ul key={blocks.length} className="my-1.5 space-y-1 ps-5 marker:text-brand [list-style:disc]">
        {items.map((it, i) => (
          <li key={i} className="ps-0.5">
            {inline(it)}
          </li>
        ))}
      </ul>
    );
    items = [];
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/) ?? line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet) {
      items.push(bullet[1]);
      continue;
    }
    flush();
    if (!line) continue;
    blocks.push(
      <p key={blocks.length} className={`my-1.5 first:mt-0 ${SUBJECT.test(line) ? "font-semibold text-ink" : ""}`}>
        {inline(line.replace(/^#{1,4}\s+/, ""))}
      </p>
    );
  }
  flush();
  return <div className={`[&>*:last-child]:mb-0 ${className}`}>{blocks}</div>;
}
