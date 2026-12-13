import { randomUUID } from "node:crypto";
import Link from "next/link";
import { requireEditor } from "@/lib/auth";
import { PlaceCreateForm } from "@/components/admin-forms";
import { getGroupLabels, getSiteSettings } from "@/lib/site-settings";
import { prisma } from "@/lib/prisma";

// 新地点和重访共用同一个记录入口，已归档地点不进入候选。
export default async function NewPlacePage() {
  await requireEditor();
  const [settings, places] = await Promise.all([
    getSiteSettings(),
    prisma.visitedPlace.findMany({
      where: { isArchived: false },
      select: { id: true, name: true, region: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return (
    <main>
      <Link className="admin-back" href="/admin/places">← 返回足迹列表</Link>
      <div className="admin-page-heading">
        <h1>记一次旅行</h1>
        <p>每次到访都有独立的手记和相册。保存后就能添加照片。</p>
      </div>
      <PlaceCreateForm groupLabels={getGroupLabels(settings)} places={places} requestId={randomUUID()} />
    </main>
  );
}
