import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getJournalDays,
  getJournalPosts,
  getJournalStats,
  formatDateCn,
  weekdayOf,
} from "@/lib/journal";

export const metadata = {
  title: "个人日志 · WAN",
  description: "每日的学习随想、项目进度与生活碎片，以及不定期的长文日记。用输出倒逼输入。",
};

/** 短日志正文最小化渲染：转义 + 保留换行 + 支持 `code` 与 **粗体** */
function renderEntryHtml(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const withMarks = escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br />");
  return withMarks.replace(
    /(^|[\s（(，。；])(#[^\s，。！？、；：）)]*[\w一-龥])/g,
    '$1<span class="jr-tag">$2</span>'
  );
}

export default function JournalPage() {
  const days = getJournalDays();
  const posts = getJournalPosts();
  const stats = getJournalStats();

  if (!days.length && !posts.length) notFound();

  // 长文按日期挂到对应的日子上，时间流里一眼能看到「这天还写了一篇长文」
  const postsByDate = new Map<string, typeof posts>();
  for (const p of posts) {
    const list = postsByDate.get(p.date) ?? [];
    list.push(p);
    postsByDate.set(p.date, list);
  }

  const timelineDates = [
    ...new Set([...days.map((d) => d.date), ...posts.map((p) => p.date)]),
  ].sort((a, b) => (a < b ? 1 : -1));

  const latestDate = stats.latestDate;

  return (
    <div className="ai-llm-scope jr">

      {/* ═══ Hero ═══ */}
      <section className="jr-hero">
        <div className="jr-hero-inner">
          <p className="jr-kicker">JOURNAL · 个人日志</p>
          <h1 className="jr-title">
            写给未来的
            <span className="jr-title-mark">自己</span>
          </h1>
          <p className="jr-lede">
            今天在想什么、卡在哪、又被什么点亮了。短的在时间流里，长的单独成篇——
            记录本身不重要，<strong>让每天都有东西可记</strong>才重要。
          </p>

          <div className="jr-stats">
            <div className="jr-stat">
              <span className="jr-stat-num">{stats.entryCount}</span>
              <span className="jr-stat-label">条随想</span>
            </div>
            <div className="jr-stat">
              <span className="jr-stat-num">{stats.postCount}</span>
              <span className="jr-stat-label">篇长文</span>
            </div>
            <div className="jr-stat">
              <span className="jr-stat-num">{stats.dayCount}</span>
              <span className="jr-stat-label">天有记录</span>
            </div>
            <div className="jr-stat">
              <span className="jr-stat-num">{stats.spanDays}</span>
              <span className="jr-stat-label">天跨度</span>
            </div>
          </div>

          {latestDate && (
            <p className="jr-updated">
              最近一次记录 · {formatDateCn(latestDate)} {weekdayOf(latestDate)}
            </p>
          )}
        </div>
      </section>

      <div className="jr-body">

        {/* ═══ 长文日志 ═══ */}
        {posts.length > 0 && (
          <section className="jr-section" id="posts">
            <div className="jr-section-head">
              <p className="jr-kicker">LONG FORM · 长文</p>
              <h2 className="jr-section-title">值得单独成篇的那些天</h2>
            </div>

            <div className="jr-post-grid">
              {posts.map((p) => (
                <Link key={p.slug} href={`/journal/${encodeURIComponent(p.slug)}/`} className="jr-post-card">
                  <div className="jr-post-top">
                    <span className="jr-post-date">
                      {p.date}
                      <em>{weekdayOf(p.date)}</em>
                    </span>
                    {p.mood && <span className="jr-post-mood" aria-hidden="true">{p.mood}</span>}
                  </div>
                  <h3 className="jr-post-title">{p.title}</h3>
                  {p.summary && <p className="jr-post-summary">{p.summary}</p>}
                  <div className="jr-post-foot">
                    <span className="jr-post-tags">
                      {p.tags.slice(0, 3).map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </span>
                    <span className="jr-post-more">读全文 →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ═══ 时间流 ═══ */}
        <section className="jr-section" id="stream">
          <div className="jr-section-head">
            <p className="jr-kicker">TIMELINE · 时间流</p>
            <h2 className="jr-section-title">每天的一两句话</h2>
          </div>

          <div className="jr-timeline">
            {timelineDates.map((date) => {
              const day = days.find((d) => d.date === date);
              const dayPosts = postsByDate.get(date) ?? [];
              return (
                <div key={date} className="jr-day">
                  <div className="jr-day-rail">
                    <span className="jr-day-dot" aria-hidden="true" />
                    <span className="jr-day-date">
                      <b>{date.slice(5).replace("-", "/")}</b>
                      <em>{date.slice(2, 4)}</em>
                    </span>
                    <span className="jr-day-week">{weekdayOf(date)}</span>
                  </div>

                  <div className="jr-day-body">
                    {day?.entries.map((e) => (
                      <article key={e.id} className="jr-entry">
                        {e.time && <span className="jr-entry-time">{e.time}</span>}
                        <div
                          className="jr-entry-text"
                          dangerouslySetInnerHTML={{ __html: renderEntryHtml(e.text) }}
                        />
                      </article>
                    ))}

                    {dayPosts.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/journal/${encodeURIComponent(p.slug)}/`}
                        className="jr-entry jr-entry-post"
                      >
                        <span className="jr-entry-time">{p.mood || "📝"}</span>
                        <div className="jr-entry-text">
                          <span className="jr-entry-post-label">长文</span>
                          {p.title}
                          <span className="jr-entry-post-arrow" aria-hidden="true">→</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══ 标签 ═══ */}
        {stats.tags.length > 0 && (
          <section className="jr-section jr-section-tags">
            <p className="jr-kicker">TAGS · 都在写什么</p>
            <div className="jr-tagline">
              {stats.tags.map((t) => (
                <span key={t.tag} className="jr-tagline-item">
                  #{t.tag}
                  <em>{t.count}</em>
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}