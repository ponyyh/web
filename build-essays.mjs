#!/usr/bin/env node
// 从 essay/*.md 生成两份产物：
//   1) essays-data.js —— 每篇文章的标题、副标题、摘要、正文 HTML 与目录
//   2) index.html 的 generated:essays 标记区间 —— 十张卡片
// 只读源文件，改写正文的渲染细节都在这里，源 md 不改动。
// 用法：node build-essays.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));

// 分类、顺序与置顶（页面展示用；不改 md 的 front matter）
const COLUMNS = [
  {
    id: 'product',
    titleKey: 'essaysColProduct',
    title: '产品与 AI',
    cover: './assets/essays/product-ai.webp',
    pinned: 'liang-wenfeng-interview-ai-product-philosophy',
    items: [
      'traditional-vs-ai-pm',
      'ai-pm-analysis-gpt62-and-sol',
      'domestic-llms-after-hundred-model-war',
      'global-llms-gemini-chatgpt-claude',
    ],
  },
  {
    id: 'dev',
    titleKey: 'essaysColDev',
    title: '工程与实践',
    cover: './assets/essays/design.webp',
    pinned: 'ai-boundaries-bird-sticker-open-source-review',
    items: [
      'why-pi-terminal-agent-developer-aesthetic',
      'choosing-prompt-workflow-agent',
      'what-is-agent-client-protocol-acp',
      'google-antigravity-agy-pros-and-frictions',
    ],
  },
];

const escapeHtml = value => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const CJK = /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/;
const joinLines = lines => lines.reduce((acc, line, index) => {
  if (!index) return line;
  const prev = acc.slice(-1);
  const next = line.slice(0, 1);
  return acc + (CJK.test(prev) || CJK.test(next) ? '' : ' ') + line;
}, '');

function safeUrl(url) {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)) return trimmed;
  return '';
}

function inline(raw) {
  let text = escapeHtml(raw.trim());
  const codes = [];
  text = text.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });
  const links = [];
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const href = safeUrl(url);
    const body = href
      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
      : label;
    links.push(body);
    return `\u0001${links.length - 1}\u0001`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  text = text.replace(/(^|[\s（(])(https?:\/\/[^\s<）)]+)/g, (match, lead, url) => {
    const href = safeUrl(url);
    return href ? `${lead}<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${url}</a>` : match;
  });
  text = text.replace(/\u0001(\d+)\u0001/g, (_, index) => links[index]);
  text = text.replace(/\u0000(\d+)\u0000/g, (_, index) => `<code>${codes[index]}</code>`);
  return text;
}

const isTableRow = line => /^\s*\|/.test(line);
const isTableDivider = line => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line) && line.includes('-');
const isListItem = line => /^\s*([-*+]|\d+\.)\s+/.test(line);
const isHeading = line => /^\s*#{1,6}\s+/.test(line);
const isRule = line => /^\s*(-\s*){3,}$/.test(line) || /^\s*(\*\s*){3,}$/.test(line);
const isQuote = line => /^\s*>/.test(line);
const isFence = line => /^\s*```/.test(line);

function renderTable(rows) {
  const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
  const head = cells(rows[0]);
  const body = rows.slice(1).map(cells);
  const th = head.map(cell => `<th>${inline(cell)}</th>`).join('');
  const trs = body.map(row => `<tr>${row.map(cell => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>`;
}

function renderList(items) {
  // items: [{ indent, ordered, text }]
  let html = '';
  const stack = [];
  for (const item of items) {
    while (stack.length && item.indent < stack[stack.length - 1].indent) {
      html += `</li></${stack.pop().tag}>`;
    }
    if (!stack.length || item.indent > stack[stack.length - 1].indent) {
      const tag = item.ordered ? 'ol' : 'ul';
      stack.push({ indent: item.indent, tag });
      html += `<${tag}><li>`;
    } else {
      html += '</li><li>';
    }
    html += inline(item.text);
  }
  while (stack.length) html += `</li></${stack.pop().tag}>`;
  return html;
}

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let index = 0;
  let sawTitle = false;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();
    if (!trimmed) { index += 1; continue; }

    if (isFence(trimmed)) {
      const code = [];
      index += 1;
      while (index < lines.length && !isFence(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    if (isHeading(trimmed)) {
      const level = trimmed.match(/^#+/)[0].length;
      const text = trimmed.replace(/^#+\s+/, '');
      index += 1;
      // 正文首个一级标题与 front matter 的 title 重复，跳过
      if (level === 1 && !sawTitle) { sawTitle = true; continue; }
      if (level === 2 || level === 3) {
        const id = `sec-${toc.length + 1}`;
        const plain = text
          .replace(/`([^`]+)`/g, '$1')
          .replace(/\*\*([^*]+)\*\*/g, '$1')
          .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
        toc.push({ id, level, text: plain });
        out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      } else {
        out.push(`<h${level}>${inline(text)}</h${level}>`);
      }
      continue;
    }

    if (isRule(trimmed)) { out.push('<hr>'); index += 1; continue; }

    if (isTableRow(line) && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
      const rows = [line];
      index += 2;
      while (index < lines.length && isTableRow(lines[index])) {
        rows.push(lines[index]);
        index += 1;
      }
      out.push(renderTable(rows));
      continue;
    }

    if (isQuote(line)) {
      const quoted = [];
      while (index < lines.length && isQuote(lines[index])) {
        quoted.push(lines[index].replace(/^\s*>\s?/, ''));
        index += 1;
      }
      out.push(`<blockquote><p>${inline(joinLines(quoted))}</p></blockquote>`);
      continue;
    }

    if (isListItem(line)) {
      const items = [];
      while (index < lines.length) {
        const current = lines[index];
        if (!current.trim()) {
          // 列表内空行：后面仍是列表项就继续
          if (index + 1 < lines.length && isListItem(lines[index + 1])) { index += 1; continue; }
          break;
        }
        const match = /^(\s*)([-*+]|\d+\.)\s+(.*)$/.exec(current);
        if (match) {
          items.push({ indent: match[1].length, ordered: /\d/.test(match[2]), text: match[3].trim() });
          index += 1;
          continue;
        }
        if (/^\s{2,}\S/.test(current) && items.length) {
          const last = items[items.length - 1];
          last.text = joinLines([last.text, current.trim()]);
          index += 1;
          continue;
        }
        break;
      }
      out.push(renderList(items));
      continue;
    }

    const paragraph = [trimmed];
    index += 1;
    while (index < lines.length) {
      const next = lines[index];
      const nextTrimmed = next.trim();
      if (!nextTrimmed) break;
      if (isHeading(nextTrimmed) || isFence(nextTrimmed) || isTableRow(next) || isQuote(next) ||
        isListItem(next) || isRule(nextTrimmed)) break;
      paragraph.push(nextTrimmed);
      index += 1;
    }
    out.push(`<p>${inline(joinLines(paragraph))}</p>`);
  }

  return { html: out.join('\n'), toc };
}

function parseFrontMatter(source) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(source);
  if (!match) throw new Error('缺少 front matter');
  const meta = {};
  for (const line of match[1].split('\n')) {
    const pair = /^([a-zA-Z]+):\s*(.*)$/.exec(line.trim());
    if (!pair) continue;
    meta[pair[1]] = pair[2].replace(/^["']|["']$/g, '').trim();
  }
  return { meta, body: source.slice(match[0].length) };
}

const splitTitle = title => {
  const at = title.indexOf('——');
  if (at < 0) return { main: title, sub: '' };
  return { main: title.slice(0, at), sub: title.slice(at) };
};

const cleanLine = (line, stripMarker = true) => (stripMarker
  ? line.replace(/^\s*>\s?/, '').replace(/^\s*([-*+]|\d+\.)\s+/, '')
  : line)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
  .replace(/[*`]/g, '')
  .replace(/\|/g, ' ');

// 只用于校验：把源 md 与渲染结果都压成纯文本后比较
function sourceText(body) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  let sawTitle = false;
  const kept = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^#{1,6}\s/.test(trimmed)) {
      if (trimmed.startsWith('# ') && !sawTitle) { sawTitle = true; continue; }
      kept.push(cleanLine(trimmed.replace(/^#+\s+/, ''), false));
      continue;
    }
    if (/^(-\s*){3,}$/.test(trimmed) || /^(\*\s*){3,}$/.test(trimmed)) continue;
    if (/^\|?[\s:|-]+\|[\s:|-]*$/.test(trimmed) && trimmed.includes('-')) continue;
    kept.push(cleanLine(trimmed));
  }
  return kept.join('').replace(/\s+/g, '');
}

const htmlText = html => html
  .replace(/<[^>]+>/g, '')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, '');

const articles = [];
const bySlug = new Map();

for (const column of COLUMNS) {
  const slugs = [column.pinned, ...column.items];
  for (const [order, slug] of slugs.entries()) {
    const file = path.join(root, 'essay', `${slug}.md`);
    const source = await readFile(file, 'utf8');
    const { meta, body } = parseFrontMatter(source);
    const { html, toc } = markdownToHtml(body);
    if (meta.slug && meta.slug !== slug) throw new Error(`${slug}: front matter slug 不一致 (${meta.slug})`);

    const src = sourceText(body);
    const rendered = htmlText(html);
    if (src !== rendered) {
      let at = 0;
      while (at < src.length && src[at] === rendered[at]) at += 1;
      throw new Error(`${slug}: 正文校验失败，第 ${at} 处起\n源: ${src.slice(at, at + 60)}\n译: ${rendered.slice(at, at + 60)}`);
    }

    const { main, sub } = splitTitle(meta.title);
    const article = {
      slug,
      column: column.id,
      pinned: order === 0,
      order,
      title: meta.title,
      titleMain: main,
      subtitle: sub,
      summary: meta.summary || '',
      date: meta.date || '',
      html,
      toc,
    };
    articles.push(article);
    bySlug.set(slug, article);
  }
}

const data = {
  generatedAt: new Date().toISOString().slice(0, 10),
  source: 'essay/*.md',
  columns: COLUMNS.map(column => ({ id: column.id, titleKey: column.titleKey, title: column.title })),
  order: articles.map(article => article.slug),
  articles,
};

const banner = `/* 由 build-essays.mjs 从 essay/*.md 生成，请勿手动编辑；改文章后重跑脚本。 */\n`;
await writeFile(path.join(root, 'essays-data.js'), `${banner}window.ESSAYS = ${JSON.stringify(data, null, 1)};\n`, 'utf8');

// 卡片：写回 index.html 的生成区间
const cardSub = article => article.subtitle
  ? `<span class="essay-card__sub" lang="zh-CN">${escapeHtml(article.subtitle)}</span>`
  : '';

const cards = COLUMNS.map((column) => {
  const pinned = bySlug.get(column.pinned);
  const items = column.items.map(slug => bySlug.get(slug));
  return `            <section class="essay-col" aria-labelledby="essay-col-${column.id}">
              <h3 class="essay-col__title" id="essay-col-${column.id}" data-i18n="${column.titleKey}">${column.title}</h3>
              <article class="essay-card essay-card--pin">
                <a class="essay-card__link" href="#essay/${pinned.slug}" data-tab-link="article">
                  <figure class="essay-card__cover">
                    <img src="${column.cover}" width="1400" height="620" alt="" loading="lazy" decoding="async">
                  </figure>
                  <div class="essay-card__body">
                    <h4 class="essay-card__title" lang="zh-CN">${escapeHtml(pinned.title)}</h4>
                    <p class="essay-card__summary" lang="zh-CN">${escapeHtml(pinned.summary)}</p>
                    <span class="essay-card__more" data-i18n="readFull">阅读全文</span>
                  </div>
                </a>
              </article>
              <ol class="essay-list">
${items.map(item => `                <li>
                  <a class="essay-card essay-card--row" href="#essay/${item.slug}" data-tab-link="article">
                    <span class="essay-card__title" lang="zh-CN">${escapeHtml(item.titleMain)}</span>
                    ${cardSub(item)}
                  </a>
                </li>`).join('\n')}
              </ol>
            </section>`;
}).join('\n');

const indexFile = path.join(root, 'index.html');
const indexHtml = await readFile(indexFile, 'utf8');
const start = '<!-- generated:essays:start -->';
const end = '<!-- generated:essays:end -->';
const from = indexHtml.indexOf(start);
const to = indexHtml.indexOf(end);
if (from < 0 || to < 0) throw new Error('index.html 缺少 essays 生成标记');
const nextIndex = `${indexHtml.slice(0, from + start.length)}\n${cards}\n            ${indexHtml.slice(to)}`;
await writeFile(indexFile, nextIndex, 'utf8');

console.log(`生成完成：${articles.length} 篇，essays-data.js ${Math.round(Buffer.byteLength(JSON.stringify(data)) / 1024)}KB，卡片已写入 index.html`);
