import type { Metadata } from "next";
import PrintButton from "./PrintButton";
import styles from "./resume.module.css";

export const metadata: Metadata = {
  title: "万志军 · Java 开发工程师简历",
  description: "万志军的在线简历：12 年服务端研发经验，专注 Java 后端、金融数据终端、微服务治理与 AI 工程化。",
};

const METRICS = [
  { value: "12+ 年", label: "服务端研发经验" },
  { value: "10 万+", label: "金融数据终端日活" },
  { value: "8 亿条", label: "数据零停机在线迁移" },
  { value: "+50%", label: "AI 辅助迁移交付效率" },
];

const EXPERIENCE = [
  {
    company: "杭州核新软件技术有限公司（同花顺）",
    role: "Java 开发工程师",
    period: "2017.06 — 至今",
    points: [
      "主导百万行 PHP 单体的 AI 辅助迁移与股票、资讯等重点业务 Java 化重构，迁移过程业务零中断；完成旧网关升级 APISIX、容器化改造与基建合规治理。",
      "负责金融数据终端异构数据源合规改造中的迁移模块：8 亿条数据零停机迁移、日志脱敏与审计组件，支撑系统通过央行金融科技认证与等保三级审计。",
      "主导 UGC 社区与用户数据域的微服务拆分，核心接口可用性 99.9%+，用户数据接入延迟下降约 40%，故障扩散面收敛 70%。",
      "负责脚本平台 2000+ 定时任务、竞品监控与风控平台、ELK 日志体系、安全漏洞修复等基础能力建设。",
    ],
  },
  {
    company: "杭州宣睿网络科技有限公司",
    role: "Java 开发工程师",
    period: "2016.06 — 2017.05",
    points: [
      "独立负责公司核心产品后端开发，基于 SpringSecurity + AOP 实现 RBAC 全局鉴权，防范越权访问。",
      "基于 Netty 搭建 WebSocket 长连接推送，实现订单与价格变动实时触达；完成阿里信用住、艺龙、去哪儿等渠道 API 对接。",
    ],
  },
  {
    company: "湖北博纵旅行社",
    role: "Java 开发工程师",
    period: "2014.06 — 2016.05",
    points: [
      "独立负责房管通项目后端开发与渠道（阿里信用住、艺龙、去哪儿、短租）API 联调，保障跨平台业务稳定运转。",
    ],
  },
];

const PROJECTS = [
  {
    title: "百万行 PHP 单体 → Java 微服务智能迁移平台",
    role: "主导",
    period: "2025.07 — 至今",
    stack: ["Java", "Spring Boot", "PHP-Parser", "AST", "LLM / RAG", "Multi-Agent"],
    background: "100W+ 行 PHP 遗留单体，人工重构周期长、业务逻辑易丢失；纯 LLM 翻译幻觉严重。目标是把非结构化代码转换变成一条可验证、可回滚的工程流水线。",
    points: [
      "AST 语义锚点与跨语言映射：基于 PHP-Parser 构建完整 AST，解析弱类型、魔术方法、全局状态等动态特性，设计 PHP–Java 中间表示层，把函数签名、ORM 查询、路由注解统一映射为 Java 开发规范。",
      "流量驱动的迁移范围收敛：接入生产网关 ELK 日志识别真实被调用接口，结合静态调用图剔除 30%+ 死代码与冗余依赖，把迁移范围收敛到有效业务域。",
      "RAG 技能原子化生成：沉淀企业框架与业务特有写法为知识库，把复杂逻辑拆成数据访问、编排、异常处理等原子技能，进行代码块级组装，解决长上下文一致性。",
      "多 Agent 自动 Debug 闭环：以「翻译—审查—修复」工作流集成 SonarQube 与单测自动生成，失败时回传错误堆栈与原始 AST 节点迭代修正；同期落地全链路 TraceId 追踪组件。",
    ],
    results: [
      { value: "4h → 30min", label: "单接口平均迁移耗时" },
      { value: "+50%", label: "整体交付效率" },
      { value: "40% → 85%", label: "首次生成通过率" },
      { value: "≥95%", label: "生成代码结构正确率" },
    ],
  },
  {
    title: "金融数据终端异构数据源安全合规治理与业务改造",
    role: "负责迁移模块",
    period: "2025.01 — 2026.01",
    stack: ["Java 8", "ShardingSphere-JDBC", "Canal", "Debezium", "ASM", "Elasticsearch"],
    background: "系统基于 MySQL + PostgreSQL 异构存储。随《金融数据安全分级指南》落地，需要同时解决双库敏感数据底数不清、存储与日志不合规，以及合规改造与低延迟体验的冲突。",
    points: [
      "异构数据分类分级（参与）：Canal 采集 MySQL binlog、Debezium 捕获 PG 逻辑复制流，统一解析 3000+ 表、8 万+ 字段；以规则引擎 + 轻量语义模型混合识别，生成动态数据资产地图。",
      "存储合规与平滑迁移（负责）：MySQL 侧使用 ShardingSphere-JDBC 透明加解密，PG 侧基于原生扩展做字段级处理；以「密文 + 索引 + 掩码」三列模型兼顾合规和查询效率。",
      "通过「双写 + 对账 + 切读」完成 8 亿条数据在线迁移，全程零停机、对账准确率 100%；核心查询损耗 <5%，研报搜索响应 <200ms。",
      "日志脱敏与审计组件（负责）：基于 ASM 字节码增强重写 Logback Appender，序列化阶段零反射脱敏；以脱敏日志 + 原文分离审计满足监管要求，接入 ES 实现合规日志实时检索。",
    ],
    results: [
      { value: "8 亿条", label: "存量数据在线迁移" },
      { value: "100%", label: "迁移对账准确率" },
      { value: "<3%", label: "脱敏组件 CPU 额外开销" },
      { value: "60% → 98%", label: "敏感字段识别准确率" },
    ],
  },
  {
    title: "UGC 社区微服务化改造",
    role: "主导",
    period: "2024.01 — 2024.08",
    stack: ["Spring Boot", "MyBatis", "MySQL", "Redis", "Kafka"],
    background: "UGC 以模块形式耦合在金融终端主工程，用户域与内容域共享单库单表。百万级装机、峰值读流量下，故障容易扩散，发布相互阻塞。",
    points: [
      "用户数据域拆分：按业务域剥离用户、画像、权限为独立 SpringBoot 服务；MySQL 按 uid 取模分表，用 MyBatis 拦截器实现轻量路由，不引入分库中间件，降低运维与故障面。",
      "异步削峰与解耦：浏览、点赞、阅读等高频写由同步落库改为 Kafka 异步接入 + 时间窗聚合批量落库，发布与数据同步通过消息解耦。",
      "稳定性兜底：Redis 计数限流 + 单机兜底，热点接口参数级限流；Redis + 本地二级缓存、空值缓存 + 随机 TTL 防穿透与雪崩；Spring 重试 + 自定义降级替代独立熔断组件。",
      "可观测与灰度：统一日志与核心指标埋点，配合监控告警和灰度发布；通过压测定位热点 Key，沉淀容量基线。",
    ],
    results: [
      { value: "99.9%+", label: "核心接口可用性" },
      { value: "60 → 15ms", label: "跨服务查询 P99" },
      { value: "↓40%", label: "用户数据接入延迟" },
      { value: "↓70%", label: "故障扩散面" },
    ],
  },
];

const VALUES = [
  { title: "复杂系统重构", text: "从遗留代码梳理、方案设计到灰度迁移，把高风险改造拆成可验证的交付步骤。" },
  { title: "稳定性与合规", text: "在高并发、低延迟与监管要求之间做工程取舍，用数据验证改造成果。" },
  { title: "AI 工程化落地", text: "不止于调用模型，用 AST、RAG 与多 Agent 工作流解决真实研发效率问题。" },
];

const SKILLS = [
  { group: "JAVA & FRAMEWORKS", items: ["Java 8–17", "JUC 并发", "JVM", "Spring Boot", "Spring Cloud", "Spring Security", "MyBatis", "Netty"] },
  { group: "DATA & MIDDLEWARE", items: ["MySQL", "PostgreSQL", "Redis", "Kafka", "Elasticsearch", "APISIX", "ShardingSphere"] },
  { group: "AI ENGINEERING", items: ["LangChain", "LangGraph", "RAG", "Multi-Agent", "PHP-Parser", "Cursor / Claude Code"] },
  { group: "ENGINEERING", items: ["Docker", "OpenResty", "ELK", "Linux", "Python", "Vue 2/3", "Git / Maven"] },
];

export default function ResumePage() {
  return (
    <div className={`resume-page ${styles.page}`}>
      <section className={styles.hero} aria-labelledby="resume-title">
        <div className={styles.heroInner}>
          <div>
            <p className={styles.kicker}>CURRICULUM VITAE · JAVA & AI ENGINEERING</p>
            <h1 id="resume-title" className={styles.name}>万志军</h1>
            <p className={styles.role}>Java 后端开发 <span>/</span> AI 工程化</p>
            <p className={styles.lede}>
              近 10 年金融数据终端研发经验，专注复杂业务重构、微服务治理与高可用保障。
              擅长把 AI 能力接进真实工程流程，让技术方案最终落到稳定、可衡量的业务结果上。
            </p>
            <div className={styles.tags} aria-label="求职信息">
              <span className={styles.tag}>杭州</span>
              <span className={styles.tag}>Java 后端 / 服务端架构</span>
              <span className={styles.tag}>AI 工程化</span>
              <span className={styles.tag}>一个月内到岗</span>
            </div>
            <div className={styles.actions}>
              <PrintButton />
              <a className={`${styles.button} ${styles.buttonSecondary}`} href="mailto:1173816592@qq.com">
                <MailIcon />
                邮件联系我
              </a>
            </div>
          </div>

          <aside className={styles.identity} aria-label="个人信息">
            <p className={styles.identityLabel}>PROFILE / 2026</p>
            <div className={styles.identityMain}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/avatar.png" alt="万志军的头像" width={82} height={82} className={styles.avatar} />
              <div>
                <p className={styles.identityName}>WAN ZHIJUN</p>
                <p className={styles.identityRole}>Backend Engineer<br />AI Engineering Practitioner</p>
              </div>
            </div>
            <dl className={styles.identityMeta}>
              <div><dt>工作年限</dt><dd>2014 年起从事研发</dd></div>
              <div><dt>最高学历</dt><dd>本科 · 全日制</dd></div>
              <div><dt>当前base</dt><dd>浙江 · 杭州</dd></div>
            </dl>
          </aside>
        </div>
      </section>

      <div className={styles.metrics} aria-label="职业关键数据">
        {METRICS.map((metric) => (
          <div className={styles.metric} key={metric.label}>
            <strong className={styles.metricValue}>{metric.value}</strong>
            <span className={styles.metricLabel}>{metric.label}</span>
          </div>
        ))}
      </div>

      <nav className={styles.anchorNav} aria-label="简历章节">
        <a href="#experience">工作经历</a>
        <a href="#projects">代表项目</a>
        <a href="#skills">专业技能</a>
        <a href="#education">教育背景</a>
      </nav>

      <div className={styles.shell}>
        <div className={styles.main}>
          <section id="experience" className={styles.section} aria-labelledby="experience-title">
            <SectionHead no="01" title="工作经历" en="WORK EXPERIENCE" id="experience-title" />
            <div>
              {EXPERIENCE.map((job) => (
                <article className={styles.experienceItem} key={job.company}>
                  <time className={styles.period}>{job.period}</time>
                  <div className={styles.experienceBody}>
                    <h3 className={styles.company}>{job.company}</h3>
                    <p className={styles.jobTitle}>{job.role}</p>
                    <ul className={styles.list}>
                      {job.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="projects" className={styles.section} aria-labelledby="projects-title">
            <SectionHead no="02" title="代表项目" en="SELECTED PROJECTS" id="projects-title" />
            {PROJECTS.map((project, index) => (
              <article className={styles.projectCard} key={project.title}>
                <header className={styles.projectHeader}>
                  <div className={styles.projectHeading}>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                    <div className={styles.projectMeta}>
                      <span className={styles.projectRole}>{project.role}</span>
                      <time className={styles.projectPeriod}>{project.period}</time>
                    </div>
                  </div>
                  <span className={styles.projectNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                </header>
                <p className={styles.projectBackground}><strong>项目背景：</strong>{project.background}</p>
                <div className={styles.projectStack} aria-label="项目技术栈">
                  {project.stack.map((item) => <span className={styles.stackItem} key={item}>{item}</span>)}
                </div>
                <ul className={styles.list}>
                  {project.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <div className={styles.projectResult} aria-label="项目成果">
                  {project.results.map((result) => (
                    <div key={result.label}>
                      <strong className={styles.resultValue}>{result.value}</strong>
                      <span className={styles.resultLabel}>{result.label}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}

            <div className={styles.moreProjects}>
              <article className={styles.moreProject}>
                <time className={styles.period}>2023.01 — 2024.06</time>
                <h3>虚拟机项目容器化改造</h3>
                <p>引入云存储解决文件共享，叠加启动检查、主动拉取与业务兜底；完成维护 10 年+ 项目的零事故容器化迁移。</p>
              </article>
              <article className={styles.moreProject}>
                <time className={styles.period}>2017.06 — 2023.01</time>
                <h3>iFinD 金融数据终端</h3>
                <p>开发股票、指数、产业链与资讯接口；维护 2000+ 定时任务、竞品监控与风控平台，推进 ELK 日志与安全改造。</p>
              </article>
            </div>
          </section>
        </div>

        <aside className={styles.sidebar}>
          <section className={styles.sideCard} aria-labelledby="value-title">
            <p className={styles.sideKicker}>WHAT I BRING</p>
            <h2 id="value-title" className={styles.sideTitle}>我能带来的价值</h2>
            <ol className={styles.valueList}>
              {VALUES.map((value, index) => (
                <li className={styles.valueItem} key={value.title}>
                  <span className={styles.valueNo}>0{index + 1}</span>
                  <div><h3>{value.title}</h3><p>{value.text}</p></div>
                </li>
              ))}
            </ol>
          </section>

          <section id="skills" className={styles.sideCard} aria-labelledby="skills-title">
            <p className={styles.sideKicker}>TECH STACK</p>
            <h2 id="skills-title" className={styles.sideTitle}>专业技能</h2>
            {SKILLS.map((skill) => (
              <div className={styles.skillGroup} key={skill.group}>
                <h3>{skill.group}</h3>
                <div className={styles.skillTags}>
                  {skill.items.map((item) => <span className={styles.skillTag} key={item}>{item}</span>)}
                </div>
              </div>
            ))}
          </section>

          <section id="education" className={styles.sideCard} aria-labelledby="education-title">
            <p className={styles.sideKicker}>EDUCATION</p>
            <h2 id="education-title" className={styles.sideTitle}>教育背景</h2>
            <p className={styles.educationSchool}>湖北汽车工业学院</p>
            <p className={styles.educationMajor}>电子商务 · 本科（全日制）</p>
            <time className={styles.educationTime}>2010.09 — 2014.06</time>
          </section>

          <section className={`${styles.sideCard} ${styles.contactCard}`} aria-labelledby="contact-title">
            <p className={styles.sideKicker}>GET IN TOUCH</p>
            <h2 id="contact-title" className={styles.sideTitle}>保持联系</h2>
            <p className={styles.contactIntro}>欢迎交流 Java 后端、系统重构与 AI 工程化相关机会。</p>
            <div className={styles.contactLinks}>
              <a className={styles.contactLink} href="tel:15355077584"><PhoneIcon />15355077584</a>
              <a className={styles.contactLink} href="mailto:1173816592@qq.com"><MailIcon />1173816592@qq.com</a>
              <a className={styles.contactLink} href="https://github.com/lemonwan" target="_blank" rel="noopener noreferrer"><GithubIcon />github.com/lemonwan</a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function SectionHead({ no, title, en, id }: { no: string; title: string; en: string; id: string }) {
  return (
    <div className={styles.sectionHead}>
      <span className={styles.sectionNo} aria-hidden="true">{no}</span>
      <div><h2 id={id} className={styles.sectionTitle}>{title}</h2><span className={styles.sectionEn}>{en}</span></div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.28-.36 6.72-1.61 6.72-7.25A5.68 5.68 0 0 0 19.22 3.3 5.3 5.3 0 0 0 19.08.1S17.92-.24 15 1.56a13.38 13.38 0 0 0-7 0C5.08-.24 3.92.1 3.92.1a5.3 5.3 0 0 0-.14 3.2 5.68 5.68 0 0 0-1.5 3.95c0 5.62 3.44 6.89 6.72 7.25A4.8 4.8 0 0 0 8 18v4M8 19c-3 .92-3-1.5-4-2" />
    </svg>
  );
}
