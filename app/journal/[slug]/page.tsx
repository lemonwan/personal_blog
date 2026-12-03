import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getJournalPost, getJournalPosts, formatDateCn, weekdayOf } from "@/lib/journal";
import { renderMarkdown, extractMarkdownToc } from "@/lib/markdown";
import CommentSection from "../../CommentSection";
import ArticleToc from "../../ArticleToc";
import ReadingProgress from "../../ai-llm/lessons/[slug]/ReadingProgress";

type Props = { params: Promise<{ slug: string }> };

const RELATED_LIMIT = 4;

export function generateStaticParams() {
  // 与笔记栏目一致：生产静态导出返回原始 slug（postbuild 会修正目录名），
  // dev 模式返回编码后的形态供 Next 校验。
  return getJournalPosts().map((p) => ({
    slug: process.env.NODE_ENV === "production" ? p.slug : encodeURIComponent(p.slug),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPost(decodeURIComponent(slug));
  if (!post) return { title: "日记" };
  return {
    title: `${post.title} | 个人日记`,
    description: post.summary || undefined,
  };
}

export default async function JournalPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getJournalPost(decodeURIComponent(slug));
  if (!post) notFound();

  const posts = getJournalPosts();
  const idx = posts.findIndex((p) => p.slug === post.slug);
  const newer = idx > 0 ? posts[idx - 1] : null;
  const older = idx < posts.length - 1 ? posts[idx + 1] : null;

  // 同标签优先，不足再补最近的其他长文
  const related = posts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const sa = a.tags.filter((t) => post.tags.includes(t)).length;
      const sb = b.tags.filter((t) => post.tags.includes(t)).length;
      return sb - sa;
    })
    .slice(0, RELATED_LIMIT);

  const html = renderMarkdown(post.body);
  const toc = extractMarkdownToc(post.body);

  return (
    <div className="ai-llm-scope jr">
      <div className="article-shell">
        <div className="article-grid">

          {/* ═══ 左侧：所有长文 ═══ */}
          <aside className="article-side">
            <div style={{ position: "sticky", top: "80px", maxHeight: "calc(100vh - 100px)", overflowY: "auto", paddingRight: "4px" }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "11px", fontWeight: 700, letterSpacing: "0.18em", color: "var(--ink-faint)", marginBottom: "16px" }}>
                个人日记 · 长文
              </div>

              <div style={{
                fontFamily: "var(--mono)", fontSize: "12px", fontWeight: 700,
                letterSpacing: "0.08em", color: "var(--accent)",
                padding: "8px 4px 6px", borderBottom: "2px solid var(--accent)", marginBottom: "4px",
              }}>
                <span>全部 {posts.length} 篇</span>
              </div>

              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {posts.map((p) => {
                  const active = p.slug === post.slug;
                  return (
                    <li key={p.slug}>
                      <Link href={`/journal/${encodeURIComponent(p.slug)}/`} className="jr-side-link" data-active={active || undefined}>
                        <span className="jr-side-date">{p.date.slice(5)}</span>
                        <span className="jr-side-title">{p.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div style={{ borderTop: "1px solid var(--line)", margin: "20px 0" }} />

              <Link href="/journal/" style={{ fontSize: "13px", color: "var(--ink-faint)", textDecoration: "none" }}>
                ← 返回日记总览
              </Link>
            </div>
          </aside>

          {/* ═══ 正文 ═══ */}
          <article className="article-main">
            <ReadingProgress />

            <div className="lesson-breadcrumb" style={{ fontSize: "14px", color: "var(--ink-faint)", marginBottom: "28px" }}>
              <Link href="/" style={{ color: "var(--ink-faint)", textDecoration: "none" }}>首页</Link>
              {" / "}
              <Link href="/journal/" style={{ color: "var(--ink-faint)", textDecoration: "none" }}>个人日记</Link>
              {" / "}{post.date}
            </div>

            <header style={{ marginBottom: "36px" }}>
              <p style={{
                display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "6px",
                fontFamily: "var(--mono)", fontSize: "12px", fontWeight: 700,
                letterSpacing: "0.15em", color: "var(--accent)", marginBottom: "14px",
              }}>
                JOURNAL · {post.date} · {weekdayOf(post.date)}
                {post.mood && <span style={{ marginLeft: "4px" }}>{post.mood}</span>}
              </p>

              <h1 style={{
                fontFamily: "'AlimamaShuHeiTi', var(--sans)", fontSize: "clamp(26px, 3.5vw, 36px)",
                fontWeight: 900, color: "var(--ink)", marginBottom: "16px", lineHeight: 1.2, wordBreak: "break-word",
              }}>
                {post.title}
              </h1>

              {post.summary && (
                <p style={{ fontSize: "16px", lineHeight: 1.8, color: "var(--ink-soft)", marginBottom: "16px", maxWidth: "42em" }}>
                  {post.summary}
                </p>
              )}

              {post.tags.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {post.tags.map((t) => (
                    <span key={t} style={{
                      fontFamily: "var(--mono)", fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em",
                      padding: "2px 10px", borderRadius: "4px", color: "var(--ink-soft)",
                    }}>
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </header>

            <div className="lesson-body" dangerouslySetInnerHTML={{ __html: html }} />

            {/* 上一篇 / 下一篇（按时间） */}
            <nav style={{
              display: "flex", justifyContent: "space-between", marginTop: "56px",
              paddingTop: "24px", borderTop: "1px solid var(--line)", flexWrap: "wrap", gap: "12px",
            }}>
              {older ? (
                <Link href={`/journal/${encodeURIComponent(older.slug)}/`} style={{
                  display: "inline-flex", alignItems: "center", gap: "8px",
                  padding: "10px 20px", borderRadius: "999px",
                  border: "2px solid var(--line)", color: "var(--ink-soft)",
                  fontWeight: 700, fontSize: "13px", textDecoration: "none",
                }}>
                  ← 更早 · {older.date.slice(5)} {older.title.length > 14 ? older.title.slice(0, 14) + "…" : older.title}
                </Link>
              ) : <span />}
              {newer ? (
                <Link href={`/journal/${encodeURIComponent(newer.slug)}/`} className="btn btn-dark" style={{ padding: "10px 24px", color: "#fff", textDecoration: "none" }}>
                  更新 · {newer.date.slice(5)} {newer.title.length > 14 ? newer.title.slice(0, 14) + "…" : newer.title} →
                </Link>
              ) : <span />}
            </nav>

            {/* 相关阅读 */}
            {related.length > 0 && (
              <section style={{ marginTop: "48px" }}>
                <p className="section-kicker" style={{ marginBottom: "14px" }}>RELATED · 相关日记</p>
                <div className="jr-related">
                  {related.map((p) => (
                    <Link key={p.slug} href={`/journal/${encodeURIComponent(p.slug)}/`} className="jr-related-card">
                      <span className="jr-related-date">{formatDateCn(p.date)}</span>
                      <span className="jr-related-title">{p.title}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <CommentSection />
          </article>

          {toc.length > 0 && <ArticleToc items={toc} />}
        </div>
      </div>
    </div>
  );
}