import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { requireEditor } from "@/lib/auth";
import { visibleMemoryWhere } from "@/lib/content-visibility";
import { getRecentVisits } from "@/lib/journal";
import { photoPreviewUrl } from "@/lib/media";
import { visitGroupLabel } from "@/lib/place-visits";
import { prisma } from "@/lib/prisma";
import { getGroupLabels, getSiteSettings } from "@/lib/site-settings";
import styles from "./dashboard.module.css";

// 从最近编辑的那次到访继续写，空间管理与补充资料放在记录之后。
export default async function AdminHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [user, query] = await Promise.all([requireEditor(), searchParams]);
  const isAdmin = user.role === "ADMIN";
  const [settings, recent, places, visits, wishes, plans, missingPins, missingCovers, history, named, members] = await Promise.all([
    getSiteSettings(),
    getRecentVisits(),
    prisma.visitedPlace.count({ where: { isArchived: false } }),
    prisma.travelMemory.count({ where: visibleMemoryWhere }),
    prisma.destination.count({ where: { isArchived: false } }),
    prisma.travelPlan.count(),
    prisma.visitedPlace.findMany({
      where: { isArchived: false, OR: [{ latitude: null }, { longitude: null }] },
      select: { id: true, name: true }, orderBy: { sortOrder: "asc" },
    }),
    prisma.destination.findMany({
      where: { isArchived: false, imagePath: { contains: "placeholder" } },
      select: { id: true, title: true }, orderBy: { rank: "asc" },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" }, take: 6,
      select: { id: true, createdAt: true, summary: true, action: true, entity: true, actor: { select: { displayName: true } } },
    }),
    isAdmin && prisma.appSetting.findUnique({ where: { key: "siteName" }, select: { key: true } }),
    isAdmin ? prisma.user.count({ where: { isActive: true } }) : 0,
  ]);

  const labels = getGroupLabels(settings);
  const pending = [
    ...missingPins.map(item => ({ href: `/admin/places/${encodeURIComponent(item.id)}#place-info`, title: item.name, action: "标记位置" })),
    ...missingCovers.map(item => ({ href: `/admin/destinations/${encodeURIComponent(item.id)}`, title: item.title, action: "添加封面" })),
  ];

  return (
    <main className={styles.dashboard}>
      {query.welcome === "1" && <p role="status" className="form-success">空间已就绪，可以开始记录旅行了。</p>}
      <header className={styles.welcome}>
        <p>{settings.visibility === "PUBLIC" ? "公开展示" : "仅成员可见"}</p>
        <h1><span>{user.displayName}</span>，欢迎回来</h1>
        <div className={styles.totals}>
          <Link href="/admin/places">{places} 个地点 · {visits} 次到访</Link>
          <Link href="/admin/destinations">{wishes} 个心愿</Link>
          <Link href="/admin/plans">{plans} 个计划</Link>
        </div>
        <div className={styles.actions}>
          <Link className="button button-dark" href="/admin/places/new"><Icon name="pen" />记录旅行</Link>
          <Link className="button" href="/admin/destinations/new"><Icon name="heart" />收藏心愿</Link>
          <Link className="button" href="/admin/plans/new"><Icon name="calendar" />新建计划</Link>
        </div>
      </header>
      {recent.length > 0 && (
        <section className={styles.recent}>
          <div className={styles.sectionTitle}>
            <h2>继续整理</h2>
            <Link href="/admin/places">全部足迹 <Icon name="arrow" size={16} /></Link>
          </div>
          <div className={styles.covers}>
            {recent.map(visit => (
              <Link key={visit.id} href={visit.editHref}>
                <Image src={photoPreviewUrl(visit.src, 640)} width={320} height={210} alt="" unoptimized
                  style={{ objectPosition: visit.position }} />
                <strong>{visit.name}</strong>
                <span>{visit.date.label} · {visitGroupLabel(labels, visit.group)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className={styles.notes}>
        {!visits && <Link href="/admin/places/new"><Icon name="book" />记下第一次旅行<Icon name="arrow" /></Link>}
        {isAdmin && members < 2 && <Link href="/admin/users"><Icon name="people" />邀请另一半一起写手记<Icon name="arrow" /></Link>}
        {isAdmin && !named && <Link href="/admin/settings"><Icon name="settings" />设置空间名称和两个人的昵称<Icon name="arrow" /></Link>}
        {pending.length > 0 && (
          <details>
            <summary>可以补充的资料 <small>{pending.length} 项</small></summary>
            <div className={styles.pending}>
              {pending.map(item => <Link key={item.href} href={item.href}>{item.title}<span>{item.action} →</span></Link>)}
            </div>
          </details>
        )}
        {history.length > 0 && (
          <details>
            <summary>最近动态</summary>
            <ul className={styles.history}>
              {history.map(item => (
                <li key={item.id}>
                  <span>{item.actor.displayName} · {item.action} {item.entity}</span>
                  <strong>{item.summary}</strong>
                  <time dateTime={item.createdAt.toISOString()}>{item.createdAt.toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })}</time>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </main>
  );
}
