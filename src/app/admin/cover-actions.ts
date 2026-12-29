"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { encodeStaticImage } from "@/lib/image-encode";
import { requireEditor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mediaIdFromPath, releaseUnusedMedia } from "@/lib/media-lifecycle";
import { getUploadDirectory, removeStoredMediaFiles } from "@/lib/media-storage";

export type CoverUploadState = { error: string; saved?: boolean };
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

// 编辑者可为现有目的地替换封面；文件、媒体记录及业务引用保持一致。
export async function uploadCoverAction(_state: CoverUploadState, form: FormData): Promise<CoverUploadState> {
  const actor = await requireEditor();
  const entityId = String(form.get("id") ?? "");
  if (entityId.length < 1 || entityId.length > 64) {
    return { error: "目的地参数无效" };
  }
  const file = form.get("image");
  if (!(file instanceof File)) return { error: "请选择一张照片" };
  const directory = getUploadDirectory();
  const imageId = randomUUID();
  const filename = `${imageId}.webp`;
  const filePath = join(directory, filename);
  let written = false;
  try {
    const exists = await prisma.destination.findUnique({ where: { id: entityId }, select: { id: true } });
    if (!exists) throw new Error("目的地已不存在，请返回列表重新选择");
    const { data: buffer, info } = await encodeStaticImage(file, {
      maxBytes: MAX_IMAGE_SIZE, allowAvif: true,
      sizeError: "请选择不超过 8 MiB 的照片", mimeError: "只支持 JPG、PNG、WebP、AVIF 照片",
      invalidError: "照片无法处理，请改用非动态的 JPG、PNG、WebP 或 AVIF 图片",
    });
    await mkdir(directory, { recursive: true });
    await writeFile(filePath, buffer, { flag: "wx" });
    written = true;
    const oldFiles = await prisma.$transaction(async tx => {
      const previous = (await tx.destination.findUniqueOrThrow({ where: { id: entityId }, select: { imagePath: true } })).imagePath;
      await tx.mediaAsset.create({ data: {
        id: imageId, ownerId: actor.id, fileName: filename, mimeType: "image/webp",
        byteSize: buffer.length, width: info.width, height: info.height, status: "PUBLIC",
      } });
      await tx.destination.update({ where: { id: entityId }, data: { imagePath: `/api/media/${imageId}` } });
      await tx.auditLog.create({ data: {
        actorId: actor.id, action: "更新", entity: "目的地封面",
        entityId, summary: "通过管理后台上传旅行照片",
      } });
      const previousId = mediaIdFromPath(previous);
      return releaseUnusedMedia(tx, previousId ? [previousId] : []);
    });
    written = false;
    await removeStoredMediaFiles(oldFiles);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/destinations/${entityId}`);
    revalidatePath("/admin/destinations");
    revalidatePath(`/admin/destinations/${entityId}`);
    return { error: "", saved: true };
  } catch (error) {
    if (written) await unlink(filePath).catch(() => {});
    return { error: error instanceof Error ? error.message : "上传失败，请稍后重试", saved: false };
  }
}
