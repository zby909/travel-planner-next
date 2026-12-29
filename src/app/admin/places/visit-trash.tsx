"use client";

import { useActionState } from "react";
import { HashDetails } from "@/components/hash-details";
import { useHydrated } from "@/components/preserving-form";
import { purgePlaceVisitAction, restorePlaceVisitAction } from "./story-actions";

type TrashedVisit = {
  id: string; label: string; title: string; photos: number; revision: number; albumRevision: number;
};

// 每条到访单独保留操作状态，冲突提示紧跟发生冲突的记录。
function TrashItem({ placeId, visit }: { placeId: string; visit: TrashedVisit }) {
  const hydrated = useHydrated();
  const [restored, restore, restoring] = useActionState(restorePlaceVisitAction, { error: "" });
  const [purged, purge, purging] = useActionState(purgePlaceVisitAction, { error: "" });
  const error = restored.error || purged.error;
  const target = <>
    <input type="hidden" name="placeId" value={placeId} />
    <input type="hidden" name="visitId" value={visit.id} />
    <input type="hidden" name="revision" value={visit.revision} />
    <input type="hidden" name="albumRevision" value={visit.albumRevision} />
  </>;
  return <article className="admin-list-item">
    <div>
      <strong>{visit.title || visit.label}</strong><span>{visit.label} · {visit.photos} 张照片</span>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
    <div className="admin-links">
      <form action={restore}>
        {target}
        <button type="submit" className="button button-dark" disabled={restoring || purging}>恢复到访</button>
      </form>
      <form action={purge} onSubmit={event => {
        if (!window.confirm(`彻底删除这次到访和相册中的 ${visit.photos} 张照片吗？此操作无法通过回收站恢复。`)) event.preventDefault();
      }}>
        {target}
        <button type="submit" className="admin-text-action" disabled={!hydrated || restoring || purging}>彻底删除</button>
      </form>
    </div>
  </article>;
}

// 回收站保留媒体占用，只有明确选择彻底删除后才释放文件。
export function VisitTrash({ placeId, visits }: { placeId: string; visits: TrashedVisit[] }) {
  if (!visits.length) return null;
  return <HashDetails className="admin-disclosure" id="visit-trash">
    <summary>回收站 · {visits.length} 次到访</summary>
    <section className="admin-panel">
      <p className="muted-copy">照片仍计入地点容量，恢复后会回到原来的时间位置。</p>
      <div className="admin-list">{visits.map(visit => <TrashItem key={visit.id} placeId={placeId} visit={visit} />)}</div>
    </section>
  </HashDetails>;
}
