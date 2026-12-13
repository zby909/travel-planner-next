import type { ChangeEvent } from "react";
import { VISIT_GROUPS, type VisitGroupLabels } from "@/lib/place-visits";

type VisitControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Props = { labels: VisitGroupLabels } & (
  | { values: Record<string, string>; onChange: (event: ChangeEvent<VisitControl>) => void }
  | { planStart?: string }
);

// 新建、编辑和计划转到访使用同一组字段。手记编辑器额外接管字段值以恢复草稿。
export function VisitFields(props: Props) {
  const fromPlan = "planStart" in props;
  // 普通表单依靠浏览器保留输入，避免在每次击键时重绘地点选择器。
  function field(name: string, value = "") {
    return "values" in props
      ? { name, value: props.values[name], onChange: props.onChange }
      : { name, defaultValue: value };
  }

  return (
    <>
      <div className="admin-form-grid">
        <label>到访日期<input type="date" {...field("happenedAt", fromPlan ? props.planStart : "")} /></label>
        <label>同行人
          <select {...field("group", "both")}>
            {VISIT_GROUPS.map(key => <option key={key} value={key}>{props.labels[key]}</option>)}
            <option value="">待补充</option>
          </select>
        </label>
        <label>日期说明（可选）<input maxLength={240} placeholder="例如：2026 年秋天" {...field("whenLabel")} /></label>
        {!fromPlan && <label>手记标题（可选）<input maxLength={150} placeholder="例如：雨中的石板路" {...field("title")} /></label>}
      </div>
      {!fromPlan && <label>手记<textarea rows={6} maxLength={20000} placeholder="写下这次旅行最想记住的事" {...field("content")} /></label>}
    </>
  );
}
