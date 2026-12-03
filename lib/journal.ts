import fs from "fs";
import path from "path";
import { cache } from "react";
import { decodeEntities } from "./content";

/**
 * 个人日志 · 数据层
 *
 * 两种形态共用 content/journal/ 目录：
 *   1. 短日志（时间流）—— content/journal/log/YYYY-MM-DD.md
 *      一天一个文件；文件内以空行分隔的段落即为一条条目，条目首行可写 `HH:MM ` 作为时间戳。
 *   2. 长文日志 —— content/journal/posts/<slug>.md
 *      带 frontmatter（title / date / summary / tags / mood），每篇一个页面。
 *
 * 所有读取都在构建期完成（静态导出），页面只消费这里导出的纯数据。
 */

export const JOURNAL_DIR = path.join(process.cwd(), "content", "journal");
const LOG_DIR = path.join(JOURNAL_DIR, "log");
const POST_DIR = path.join(JOURNAL_DIR, "posts");

/* ─────────────── 通用：frontmatter 解析 ─────────────── */

type FrontmatterValue = string | string[];

function parseFrontmatter(raw: string): { data: Record<string, FrontmatterValue>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };

  const data: Record<string, FrontmatterValue> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    const v = value.trim().replace(/^["']|["']$/g, "");
    if (v.startsWith("[") && v.endsWith("]")) {
      data[key] = v
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      data[key] = v;
    }
  }
  return { data, body: raw.slice(match[0].length) };
}

function readFileOrNull(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

function listMd(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .sort();
  } catch {
    return [];
  }
}

/* ─────────────── 日期工具（全部按 UTC 处理，避免构建机时区影响） ─────────────── */

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function parseDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function weekdayOf(date: string): string {
  return WEEKDAYS[parseDate(date).getUTCDay()];
}

export function formatDateCn(date: string): string {
  const d = parseDate(date);
  return `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
}

export function yearOf(date: string): string {
  return date.slice(0, 4);
}

export function monthOf(date: string): string {
  return date.slice(5, 7);
}

/** 两个日期相差的天数（a - b） */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDate(a).getTime() - parseDate(b).getTime()) / 86400000);
}

function validDate(s: string | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseDate(s).getTime());
}

/* ─────────────── 短日志条目 ─────────────── */

export interface JournalEntry {
  /** 稳定 id：`<date>-<index>` */
  id: string;
  date: string;
  /** HH:MM；正文无时间戳时为 null */
  time: string | null;
  text: string;
}

const TIME_PREFIX = /^(\d{1,2}:\d{2})\s+/;

export const getJournalEntries = cache((): JournalEntry[] => {
  const entries: JournalEntry[] = [];

  for (const file of listMd(LOG_DIR)) {
    const date = file.replace(/\.md$/, "");
    if (!validDate(date)) continue;

    const raw = readFileOrNull(path.join(LOG_DIR, file));
    if (!raw) continue;

    // 去掉 frontmatter 后按空行切段；段内换行保留（渲染时转换为 <br>）
    const body = parseFrontmatter(raw).body;
    const blocks = body
      .split(/\r?\n\s*\r?\n/)
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    blocks.forEach((block, i) => {
      const m = block.match(TIME_PREFIX);
      const time = m ? m[1].padStart(5, "0") : null;
      const text = m ? block.slice(m[0].length) : block;
      entries.push({ id: `${date}-${i}`, date, time, text });
    });
  }

  // 日期倒序；同一天内按时间倒序（无时间的排在当天最后）
  return entries.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    const ta = a.time ?? "";
    const tb = b.time ?? "";
    if (ta !== tb) return ta < tb ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });
});

export interface JournalDay {
  date: string;
  weekday: string;
  entries: JournalEntry[];
}

export const getJournalDays = cache((): JournalDay[] => {
  const byDate = new Map<string, JournalEntry[]>();
  for (const e of getJournalEntries()) {
    const list = byDate.get(e.date);
    if (list) list.push(e);
    else byDate.set(e.date, [e]);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, entries]) => ({ date, weekday: weekdayOf(date), entries }));
});

/* ─────────────── 长文日志 ─────────────── */

export interface JournalPostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  /** 可选情绪标注：一个 emoji，列表里以贴纸形式展示 */
  mood: string;
}

export interface JournalPost extends JournalPostMeta {
  body: string;
}

function postFromFile(file: string): JournalPost | null {
  const slug = file.replace(/\.md$/, "");
  const raw = readFileOrNull(path.join(POST_DIR, file));
  if (!raw) return null;

  const { data, body } = parseFrontmatter(raw);
  const date = validDate(typeof data.date === "string" ? data.date : undefined)
    ? (data.date as string)
    : null;
  if (!date) {
    // 没写或写错日期时退回用文件名（约定 slug 以 YYYY-MM-DD 开头）
    const fromName = slug.match(/^(\d{4}-\d{2}-\d{2})/);
    if (!fromName) {
      console.warn(`[journal] 跳过 ${file}：缺少 date 且文件名不含日期`);
      return null;
    }
    return {
      slug,
      title: (data.title as string) || slug,
      date: fromName[1],
      summary: (data.summary as string) || "",
      tags: Array.isArray(data.tags) ? data.tags : [],
      mood: (data.mood as string) || "",
      body,
    };
  }

  return {
    slug,
    title: (data.title as string) || slug,
    date,
    summary: (data.summary as string) || "",
    tags: Array.isArray(data.tags) ? data.tags : [],
    mood: (data.mood as string) || "",
    body,
  };
}

export const getJournalPosts = cache((): JournalPost[] =>
  listMd(POST_DIR)
    .map(postFromFile)
    .filter((p): p is JournalPost => p !== null)
    .sort((a, b) => (a.date === b.date ? (a.slug < b.slug ? 1 : -1) : a.date < b.date ? 1 : -1))
);

export function getJournalPost(slug: string): JournalPost | undefined {
  return getJournalPosts().find((p) => p.slug === slug);
}

/* ─────────────── 概览统计（首页/栏目页用） ─────────────── */

export interface JournalStats {
  entryCount: number;
  postCount: number;
  dayCount: number;
  /** 距今的总记录跨度（天）：首条记录 → 今天 */
  spanDays: number;
  latestDate: string | null;
  tags: { tag: string; count: number }[];
}

export const getJournalStats = cache((): JournalStats => {
  const entries = getJournalEntries();
  const days = getJournalDays();
  const posts = getJournalPosts();

  const dates = [...days.map((d) => d.date), ...posts.map((p) => p.date)].sort();
  const latestDate = dates.length ? dates[dates.length - 1] : null;
  const earliestDate = dates.length ? dates[0] : null;
  const today = new Date().toISOString().slice(0, 10);

  const tagCount = new Map<string, number>();
  for (const p of posts) for (const t of p.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);

  return {
    entryCount: entries.length,
    postCount: posts.length,
    dayCount: new Set(days.map((d) => d.date)).size,
    spanDays: earliestDate ? daysBetween(today, earliestDate) + 1 : 0,
    latestDate,
    tags: [...tagCount.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || (a.tag < b.tag ? -1 : 1)),
  };
});

/** 短日志纯文本（供全站搜索） */
export function getJournalShortPlainText(): string {
  return decodeEntities(getJournalEntries().map((e) => e.text).join(" "));
}