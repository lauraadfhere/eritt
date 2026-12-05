import { Fragment, type ReactNode } from "react";

// Minimal renderer for the lesson-library markdown subset: headings, paragraphs,
// "- "/"1. " lists, tables, checkboxes, "> " quotes, **bold**, *italic*, ~~strike~~.
// No HTML is ever injected.

function inline(text: string, key = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|~~([^~]+)~~|\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = key;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] ? <strong key={i++}>{m[1]}</strong> : m[2] ? <del key={i++}>{m[2]}</del> : <em key={i++}>{m[3]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const isTableRow = (s: string) => s.startsWith("|") && s.endsWith("|");
const isOrdered = (s: string) => /^\d{1,2}\.\s/.test(s);
const isListItem = (s: string) => /^[-*]\s/.test(s) && !/^- \[ \]/.test(s);
const isCheckItem = (s: string) => /^- \[ \]/.test(s);
const isBlockStart = (s: string) => /^(>|#{2,5}\s|[-*]\s|\d{1,2}\.\s)/.test(s) || isTableRow(s);

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const lines = source.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }
    const heading = line.match(/^(#{2,5})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      blocks.push(
        level <= 3 ? (
          <h3 key={k++} className={level === 2 ? "md-h2" : "md-h3"}>
            {inline(heading[2])}
          </h3>
        ) : (
          <h4 key={k++} className="md-h4">
            {inline(heading[2])}
          </h4>
        ),
      );
      i += 1;
      continue;
    }
    if (isTableRow(line)) {
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i].trim())) {
        const cells = lines[i++].trim().slice(1, -1).split("|").map((c) => c.trim());
        if (!/^[-:\s|]+$/.test(cells.join(""))) rows.push(cells);
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={k++} className="md-table-wrap">
          <table className="md-table">
            {head && (
              <thead>
                <tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {body.map((r, j) => (
                <tr key={j}>{r.map((c, x) => <td key={x}>{inline(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) quote.push(lines[i++].trim().replace(/^>\s?/, ""));
      blocks.push(
        <blockquote key={k++}>
          {quote.map((q, j) => (
            <p key={j} className="m-0!">
              {inline(q)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }
    if (isCheckItem(line)) {
      const items: string[] = [];
      while (i < lines.length && isCheckItem(lines[i].trim())) items.push(lines[i++].trim().replace(/^- \[ \]\s*/, ""));
      blocks.push(
        <ul key={k++} className="md-checklist">
          {items.map((it, j) => (
            <li key={j}>
              <span aria-hidden className="md-checkbox" />
              {inline(it)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }
    if (isListItem(line) || isOrdered(line)) {
      const ordered = isOrdered(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? isOrdered(lines[i].trim()) : isListItem(lines[i].trim()))) {
        items.push(lines[i++].trim().replace(/^([-*]|\d{1,2}\.)\s+/, ""));
      }
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={k++}>
          {items.map((it, j) => (
            <li key={j}>{inline(it)}</li>
          ))}
        </Tag>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i].trim())) para.push(lines[i++].trim());
    blocks.push(<p key={k++}>{inline(para.join(" "))}</p>);
  }
  return <div className={`prose-lesson ${className}`}>{blocks.map((b, j) => <Fragment key={j}>{b}</Fragment>)}</div>;
}

export function InlineMarkdown({ text }: { text: string }) {
  return <>{inline(text)}</>;
}
