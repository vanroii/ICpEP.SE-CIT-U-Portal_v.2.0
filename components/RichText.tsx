import React from 'react';

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/');
}

/**
 * Renders inline formatting: **bold**, _italic_, *italic*, <u>underline</u>,
 * [link](url), and ![alt](url).
 */
export function InlineRichText({ text }: { text: string }): React.ReactElement {
  return <>{parseInline(text, 'i')}</>;
}

function parseInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Order matters: images before links, bold (**) before italic (*).
  const pattern = /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|<u>([\s\S]+?)<\/u>|_([^_\n]+?)_|\*([^*\n]+?)\*/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    // For _italic_, avoid matching underscores inside words (e.g. foo_bar).
    if (match[7] !== undefined) {
      const prev = match.index > 0 ? text[match.index - 1] : '';
      const next = text[match.index + match[0].length] || '';
      if (/\w/.test(prev) || /\w/.test(next)) {
        continue;
      }
    }

    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${idx++}`;

    if (match[1] !== undefined && match[2] !== undefined) {
      const alt = match[1];
      const src = match[2];
      if (isSafeUrl(src)) {
        nodes.push(
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={key}
            src={src}
            alt={alt}
            className="my-2 inline-block max-h-[420px] max-w-full rounded-lg object-contain"
          />
        );
      } else {
        nodes.push(match[0]);
      }
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const label = match[3];
      const href = match[4];
      if (isSafeUrl(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-dark underline hover:opacity-80 dark:text-brand-light"
          >
            {parseInline(label, key)}
          </a>
        );
      } else {
        nodes.push(match[0]);
      }
    } else if (match[5] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {parseInline(match[5], key)}
        </strong>
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <u key={key}>
          {parseInline(match[6], key)}
        </u>
      );
    } else if (match[7] !== undefined) {
      nodes.push(
        <em key={key}>
          {parseInline(match[7], key)}
        </em>
      );
    } else if (match[8] !== undefined) {
      nodes.push(
        <em key={key}>
          {parseInline(match[8], key)}
        </em>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Renders block + inline formatting for post/event/news bodies:
 * headings (#, ##, ###), unordered lists (- / *), ordered lists (1.),
 * paragraphs, and inline styles (**bold**, _italic_, <u>underline</u>, links, images).
 */
export function RichText({ text, className = '' }: { text: string; className?: string }): React.ReactElement {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    const hMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (hMatch) {
      const level = hMatch[1].length;
      const content = parseInline(hMatch[2], `h-${i}`);
      if (level === 1) {
        blocks.push(<h1 key={i} className="text-xl font-bold tracking-tight text-ink">{content}</h1>);
      } else if (level === 2) {
        blocks.push(<h2 key={i} className="text-lg font-bold tracking-tight text-ink">{content}</h2>);
      } else {
        blocks.push(<h3 key={i} className="text-base font-semibold text-ink">{content}</h3>);
      }
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      const start = i;
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={start} className="list-disc space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{parseInline(item, `ul-${start}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      const start = i;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={start} className="list-decimal space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{parseInline(item, `ol-${start}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    const start = i;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={start} className="whitespace-pre-line">
        {parseInline(paraLines.join('\n'), `p-${start}`)}
      </p>
    );
  }

  return <div className={`space-y-3 ${className}`}>{blocks}</div>;
}
