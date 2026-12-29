"use client";

import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { VisitFields } from "@/components/visit-fields";
import { getVisitDate, visitGroupLabel, type VisitGroupLabels } from "@/lib/place-visits";
import { savePlaceStoryAction, type StoryFormState } from "./story-actions";
import { useEditorReady, useVisitDraft } from "./use-visit-draft";

export type EditableVisit = {
  id: string; title: string; content: string; happenedAt: Date | null;
  whenLabel: string; group: string | null; revision: number;
};

// 保留本机草稿并检查手记版本，保存成功后打开对应到访。
export function VisitNoteForm({ placeId, visit, requestId, userId, labels }: {
  placeId: string; visit: EditableVisit | null; requestId: string; userId: string; labels: VisitGroupLabels;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const ready = useEditorReady();
  const [creationId, setCreationId] = useState(requestId);
  const [baseRevision, setBaseRevision] = useState(visit?.revision ?? 0);
  const [dismissedError, setDismissedError] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({
    happenedAt: visit?.happenedAt?.toISOString().slice(0, 10) ?? "", group: visit ? visit.group ?? "" : "both",
    whenLabel: visit?.whenLabel ?? "", title: visit?.title ?? "", content: visit?.content ?? "",
  });
  const draft = useVisitDraft(
    formRef,
    `travel-draft:${userId}:${visit?.id ?? `new-${placeId}`}`,
    visit?.revision ?? 0,
    (values, restoredRequestId, restoredRevision) => {
      setFields(values);
      setBaseRevision(restoredRevision);
      if (!visit && restoredRequestId) setCreationId(restoredRequestId);
    },
    visit ? undefined : creationId,
  );

  // 受控字段在服务端拒绝保存时仍保留当前文字。
  function update(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setFields(previous => ({ ...previous, [name]: value }));
  }

  // 服务端确认保存后清理草稿，再刷新到访的最新版本。
  async function save(previous: StoryFormState, form: FormData) {
    setDismissedError(false);
    const result = await savePlaceStoryAction(previous, form);
    if (!result.error && result.visitId) {
      draft.clear();
      router.replace(`/admin/places/${encodeURIComponent(placeId)}?visit=${encodeURIComponent(result.visitId)}&noteSaved=1#place-journal`);
      router.refresh();
    }
    return result;
  }

  const [state, action, pending] = useActionState(save, { error: "" });
  return <>
    {draft.draft ? <div className="visit-draft-notice" role="status">
      <p>{draft.draft.revision !== (visit?.revision ?? 0) ? "本机留有较早版本的草稿，可恢复到表单中核对后再保存。" : "这个标签页留有未保存的草稿。"}</p>
      <button type="button" onClick={draft.restore}>恢复草稿</button>
      <button type="button" onClick={draft.clear}>丢弃草稿</button>
    </div> : null}
    <form ref={formRef} action={action} onChange={draft.remember} className="admin-form memory-form place-note-form">
      <input type="hidden" name="placeId" value={placeId} />
      <input type="hidden" name="visitId" value={visit?.id ?? ""} />
      <input type="hidden" name="requestId" value={creationId} />
      <input type="hidden" name="revision" value={state.revision ?? baseRevision} />
      <fieldset className="visit-note-fields" disabled={!ready || pending}>
        {visit && baseRevision !== visit.revision ? <div className="visit-draft-notice">
          <p role="status">草稿来自较早版本，服务器上的手记已有更新。请核对下方内容，把想保留的部分合并到表单，再确认继续编辑。</p>
          <details>
            <summary>查看当前已保存的最新手记</summary>
            <p>{getVisitDate(visit).label} · {visitGroupLabel(labels, visit.group)}</p>
            {visit.happenedAt && visit.whenLabel ? <p>日期说明：{visit.whenLabel}</p> : null}
            <p><strong>{visit.title || "未填写标题"}</strong></p>
            <p>{visit.content || "未填写正文"}</p>
          </details>
          <button type="button" onClick={() => {
            setBaseRevision(visit.revision);
            draft.rebase(visit.revision);
            setDismissedError(true);
          }}>已核对，基于最新版本继续编辑</button>
        </div> : null}
        <VisitFields labels={labels} values={fields} onChange={update} />
        {state.error && !dismissedError ? <p className="form-error" role="alert">{state.error}</p> : null}
        <div className="admin-save-row">
          <button type="submit" className="button button-dark" disabled={pending}>{pending ? "保存中…" : "保存到访记录"}</button>
          {draft.dirty ? <small role="status">{draft.stored ? "草稿已保存在此标签页" : "还有未保存的修改"}</small> : null}
        </div>
      </fieldset>
    </form>
  </>;
}
