import Link from "next/link";
import { Icon } from "./icons";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import styles from "./home-member-panel.module.css";

type RecentVisitLink = { editHref: string; name: string };

// 仅在成员登录后查询即将出发的旅行计划，并复用首页已读取的最近编辑到访。
export async function HomeMemberPanel({ name, latestVisit }: { name: string; latestVisit?: RecentVisitLink | null }) {
  const plan = await prisma.travelPlan.findFirst({
    where: {
      status: { in: ["PLANNED", "BOOKED"] },
      startDate: { gte: new Date(new Date().toISOString().slice(0, 10)) },
    },
    orderBy: { startDate: "asc" },
    select: { id: true, title: true, startDate: true },
  });
  return <aside className={`page-width ${styles.panel}`} aria-label="成员快捷入口">
    <div className={styles.prompt}>
      <span>{name}，欢迎回来</span>
      <Link href="/admin/places/new"><Icon name="pen" size={16} />记录旅行</Link>
    </div>
    {plan ? <Link href={`/admin/plans/${encodeURIComponent(plan.id)}`}><small>下一次出发 · {formatDate(plan.startDate)}</small><strong>{plan.title} ↗</strong></Link> : <Link href="/admin/plans/new"><small>下一次出发</small><strong>安排一趟旅行 ↗</strong></Link>}
    {latestVisit ? (
      <Link href={latestVisit.editHref}><small>继续整理</small><strong>{latestVisit.name} ↗</strong></Link>
    ) : (
      <Link href="/admin/destinations/new"><small>想去的地方</small><strong>添加心愿 ↗</strong></Link>
    )}
  </aside>;
}
