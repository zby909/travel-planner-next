import { NextRequest, NextResponse } from "next/server";
import { noStore, restoreAdministrator } from "@/lib/restore-auth";
import { finishRestoreUpload } from "@/lib/restore-upload";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const admin = await restoreAdministrator(request);
  if (!admin) return NextResponse.json({ error: "仅允许同源管理员完成上传", resumable: false }, { status: 403, headers: noStore });
  try {
    const value = await request.json();
    if (typeof value?.uploadId !== "string") return NextResponse.json({ error: "缺少上传任务编号", resumable: false }, { status: 400, headers: noStore });
    const result = await finishRestoreUpload(value.uploadId, admin.id);
    return NextResponse.json(result, { status: "error" in result ? 400 : 200, headers: noStore });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "备份校验失败", resumable: false }, { status: 400, headers: noStore });
  }
}
