import "server-only";
import sharp from "sharp";

type ImageOptions = {
  maxBytes: number;
  allowAvif: boolean;
  sizeError: string;
  mimeError?: string;
  invalidError: string;
};

// 网页上传先校验声明的 MIME，所有入口都按图片内容验证静态格式并重编码以去除 EXIF/GPS。
export async function encodeStaticImage(file: File, options: ImageOptions) {
  if (file.size < 20 || file.size > options.maxBytes) throw new RangeError(options.sizeError);
  if (options.mimeError && !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    && !(options.allowAvif && file.type === "image/avif")) throw new Error(options.mimeError);
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000, failOn: "error" });
    const meta = await image.metadata();
    const avif = options.allowAvif && meta.format === "heif" && meta.compression === "av1";
    if ((!avif && !["jpeg", "png", "webp"].includes(meta.format ?? "")) || (meta.pages ?? 1) !== 1) throw new Error();
    return await image.rotate().resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 }).toBuffer({ resolveWithObject: true });
  } catch {
    throw new Error(options.invalidError);
  }
}
