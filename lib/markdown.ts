/**
 * 极简 Markdown 渲染器 —— 只为「个人日志」服务，不追求完整 CommonMark。
 *
 * 支持的语法：
 *   # ~ ####        标题（渲染为 <h2>~<h5>，h1 留给页面标题）
 *   段落 / 换行      单换行 → <br>
 *   **粗体** *斜体* `行内代码` ~~删除线~~ [链接](url)
 *   ``` 代码块       带语言标注，输出深色 srcbox 样式，与笔记栏目一致
 *   > 引用
 *   - / * / 1. 列表（支持一层嵌套）
 *   --- 分隔线
 *   | 表格 |
 *
 * 所有文本先做 HTML 转义，再拼接标签 —— 内容可安全用于 dangerouslySetInnerHTML。
 */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 行内语法：先转义，再替换标记 */
export function renderInline(text: string): string {
  let s = escapeHtml(text);

  // 行内代码优先，避免其中的 * _ 被当作格式
  const codeStore: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_, code: string) => {
    codeStore.push(code);
    return `\u0000CODE${codeStore.length - 1}\u0000`;
  });

  // 链接 [文字](url) —— 只允许 http(s)/mailto/站内路径，防 javascript:
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label: string, url: string) => {
    const safe = /^(https?:\/\/|mailto:|\/|#)/.test(url);
    if (!safe) return match;
    const external = /^https?:\/\//.test(url);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${url}"${attrs}>${label}</a>`;
  });

  s = s
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

  return s.replace(/\u0000CODE(\d+)\u0000/g, (_, i: string) => `<code>${codeStore[Number(i)]}</code>`);
}

const LANG_LABEL: Record<string, string> = {
  java: "Java",
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  python: "Python",
  py: "Python",
  html: "HTML",
  css: "CSS",
  md: "Markdown",
};

function renderCodeBlock(lang: string, code: string): string {
  const label = LANG_LABEL[lang.toLowerCase()] ?? (lang ? lang.toUpperCase() : "TEXT");
  return `<div class="srcbox"><div class="srcbox-head"><span class="srcbox-file"><b>${escapeHtml(label)}</b></span></div><pre><code>${escapeHtml(code)}</code></pre></div>`;
}

interface ListItem {
  text: string;
  children: ListItem[];
}

/**
 * 渲染一组列表项，支持一层嵌套。
 * ordered 由外层块的标记决定：整块全用 `1.` 才是 <ol>，混写时按无序列表处理，
 * 避免出现「有序列表里混进无序条目」的怪异渲染。
 */
function renderList(items: ListItem[], ordered: boolean): string {
  const tag = ordered ? "ol" : "ul";
  const body = items
    .map((it) => {
      const nested = it.children.length ? renderList(it.children, false) : "";
      return `<li>${renderInline(it.text)}${nested}</li>`;
    })
    .join("");
  return `<${tag}>${body}</${tag}>`;
}

export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];

  let i = 0;
  let h2Count = 0;
  while (i < lines.length) {
    const line = lines[i];

    // 空行
    if (!line.trim()) {
      i++;
      continue;
    }

    // 代码块
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1] || "";
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        code.push(lines[i]);
        i++;
      }
      i++; // 跳过结束的 ```
      out.push(renderCodeBlock(lang, code.join("\n")));
      continue;
    }

    // 分隔线
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      out.push('<hr class="md-hr" />');
      i++;
      continue;
    }

    // 标题：# → h2（h1 留给页面标题）
    // 日志里 `##` 和 `###` 都是视觉上的一节，所以两者都分配 id 并进入右侧大纲
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = Math.min(heading[1].length + 1, 5);
      const id = heading[1].length === 2 || heading[1].length === 3 ? ` id="s${++h2Count}"` : "";
      out.push(`<h${level}${id}>${renderInline(heading[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // 引用块：连续的 > 行合并
    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${quote.map((q) => `<p>${renderInline(q)}</p>`).join("")}</blockquote>`);
      continue;
    }

    // 表格：| a | b | + 分隔行
    if (/^\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (row: string) =>
        row
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) {
        rows.push(cells(lines[i]));
        i++;
      }
      out.push(
        `<table class="nb-table"><thead><tr>${head
          .map((c) => `<th>${renderInline(c)}</th>`)
          .join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`
      );
      continue;
    }

    // 列表（支持一层缩进嵌套）
    if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      const top: ListItem[] = [];
      let allOrdered = true;
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        const raw = lines[i];
        const indent = raw.match(/^\s*/)![0].length;
        const text = raw.replace(/^\s*([-*+]|\d+[.)])\s+/, "");
        const orderedItem = /^\s*\d+[.)]\s+/.test(raw);
        if (indent >= 2 && top.length) {
          top[top.length - 1].children.push({ text, children: [] });
        } else {
          if (!orderedItem) allOrdered = false;
          top.push({ text, children: [] });
        }
        i++;
      }
      out.push(renderList(top, allOrdered));
      continue;
    }

    // 段落：连续非空、非块级起始的行合并，单换行转 <br>
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^>\s?/.test(lines[i]) &&
      !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i]) &&
      !/^\|.*\|\s*$/.test(lines[i])
    ) {
      para.push(lines[i]);
      i++;
    }
    if (para.length) {
      out.push(`<p>${para.map((p) => renderInline(p)).join("<br />")}</p>`);
    } else {
      i++; // 兜底，避免死循环
    }
  }

  return out.join("\n");
}

/** 从 Markdown 提取 ## / ### 标题生成右侧大纲；id 与 renderMarkdown 输出的标题 id 一一对应 */
export function extractMarkdownToc(source: string): { id: string; title: string }[] {
  const items: { id: string; title: string }[] = [];
  let n = 0;
  for (const line of source.split(/\r?\n/)) {
    const m = line.match(/^#{2,3}\s+(.+)$/);
    if (!m) continue;
    const title = m[1].replace(/[*`~[\]]/g, "").trim();
    if (!title) continue;
    n++;
    items.push({ id: `s${n}`, title });
  }
  return items;
}