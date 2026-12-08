export function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderInlineMarkdown(line: string): string {
  const escaped = escapeHtml(line);
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
}

/**
 * Minimal Markdown-to-HTML renderer for plain-prose copy files (# h1, ## h2, - list, paragraphs, `code`).
 */
export function renderPlainMarkdownHtml(md: string): { title: string; html: string } {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let title = '';
  const out: string[] = [];
  let inList = false;
  let inFence = false;
  let fenceLines: string[] = [];
  let para: string[] = [];

  const flushPara = () => {
    if (para.length > 0) {
      out.push(`<p>${renderInlineMarkdown(para.join(' '))}</p>`);
      para = [];
    }
  };
  const flushList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('```')) {
      flushPara();
      flushList();
      if (inFence) {
        out.push(`<pre class="aq-schematic">${escapeHtml(fenceLines.join('\n'))}</pre>`);
        fenceLines = [];
        inFence = false;
      } else {
        inFence = true;
      }
      continue;
    }
    if (inFence) {
      fenceLines.push(raw);
      continue;
    }
    const line = trimmed;
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    if (line.startsWith('# ')) {
      flushPara();
      flushList();
      title = line.slice(2).trim();
      out.push(`<h1>${renderInlineMarkdown(title)}</h1>`);
      continue;
    }
    if (line.startsWith('## ')) {
      flushPara();
      flushList();
      out.push(`<h2>${renderInlineMarkdown(line.slice(3).trim())}</h2>`);
      continue;
    }
    if (line.startsWith('- ')) {
      flushPara();
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${renderInlineMarkdown(line.slice(2).trim())}</li>`);
      continue;
    }
    flushList();
    para.push(line);
  }
  if (inFence && fenceLines.length > 0) {
    out.push(`<pre class="aq-schematic">${escapeHtml(fenceLines.join('\n'))}</pre>`);
  }
  flushPara();
  flushList();
  return { title, html: out.join('\n') };
}

export interface StructuredCopy {
  title: string;
  intro: string;
  sections: Record<string, string>;
  fields: Record<string, string>;
}

/**
 * Parse a structured copy/*.md file containing `# Title`, intro paragraph(s),
 * `## Section` prose, and `- Key: Value` labels.
 */
export function parseStructuredCopy(md: string): StructuredCopy {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  let title = '';
  const introLines: string[] = [];
  const sections: Record<string, string> = {};
  const fields: Record<string, string> = {};
  let currentSection = '';
  const sectionBuf: string[] = [];

  const flushSection = () => {
    if (currentSection && sectionBuf.length > 0) {
      sections[currentSection] = sectionBuf.join(' ').trim();
      sectionBuf.length = 0;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('# ')) {
      title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith('## ')) {
      flushSection();
      currentSection = line.slice(3).trim();
      continue;
    }
    if (line.startsWith('- ')) {
      const item = line.slice(2);
      const colon = item.indexOf(':');
      if (colon !== -1) {
        const key = item.slice(0, colon).trim();
        const val = item.slice(colon + 1).trim();
        fields[key] = val;
      }
      continue;
    }
    if (!currentSection) {
      introLines.push(line);
    } else {
      sectionBuf.push(line);
    }
  }
  flushSection();

  return {
    title,
    intro: introLines.join(' ').trim(),
    sections,
    fields,
  };
}

/**
 * Parse copy/email-signin.md (`Subject: ...\n\n<body>`).
 */
export function parseEmailTemplate(md: string): { subject: string; bodyTemplate: string } {
  const normalized = md.replace(/\r\n/g, '\n').trim();
  const firstNewline = normalized.indexOf('\n');
  if (firstNewline === -1) {
    return { subject: 'sign-in link for aquarius\u2652\uFE0Elab', bodyTemplate: normalized };
  }
  const firstLine = normalized.slice(0, firstNewline).trim();
  const subject = firstLine.toLowerCase().startsWith('subject:')
    ? firstLine.slice('subject:'.length).trim()
    : 'sign-in link for aquarius\u2652\uFE0Elab';
  const bodyTemplate = normalized.slice(firstNewline + 1).trim();
  return { subject, bodyTemplate };
}
