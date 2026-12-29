import type { ApiScope } from "@/lib/api-auth";

// 只有会返回既有数据的预览需要额外读取权限，提交和取消按草稿类型检查写入权限。
export function requiredImportScopes(kind: unknown, stage: "prepare" | "mutate"): ApiScope[] | null {
  switch (kind) {
    case "visits":
      return ["visits:write"];
    case "destinations":
      return ["destinations:write"];
    case "visits-update":
    case "timeline":
      return stage === "prepare" ? ["visits:read", "visits:write"] : ["visits:write"];
    case "destinations-update":
      return stage === "prepare" ? ["destinations:read", "destinations:write"] : ["destinations:write"];
    default:
      return null;
  }
}
