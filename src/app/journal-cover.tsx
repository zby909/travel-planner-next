"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import styles from "./home-editorial.module.css";

export type CoverPhoto = { src: string; position?: string; label: string; href: string };

// 封面只加载正在翻看的这一张。首次打开时优先展示成员选出的照片。
export function JournalCover({ photos, startWithPhoto, children }: {
  photos: CoverPhoto[];
  startWithPhoto: boolean;
  children: ReactNode;
}) {
  const [selection, setSelection] = useState(startWithPhoto ? 1 : 0);
  const count = photos.length + 1;
  const current = selection % count;
  const photo = photos[current - 1];

  return (
    <section className={styles.cover} aria-labelledby="cover-title">
      <div className={photo ? styles.photo : styles.illustration}>
        <Image key={photo?.src || "landscape"} src={photo?.src || "/images/lakeside-journal.webp"}
          alt="" fill preload sizes="100vw" style={{ objectPosition: photo?.position }} />
      </div>
      <div className={`page-width ${styles.spread}`}>
        <div className={styles.copy}>{children}</div>
        {photos.length > 0 && (
          <div className={styles.controls} role="group" aria-label="翻看封面">
            <span aria-live="polite">
              {photo ? <Link href={photo.href}><Icon name="pin" size={15} />{photo.label}</Link>
                : <span className="sr-only">手绘封面</span>}
            </span>
            <button type="button" aria-label="上一张封面" onClick={() => setSelection((current + count - 1) % count)}>
              <Icon name="left" size={18} />
            </button>
            <button type="button" aria-label="下一张封面" onClick={() => setSelection((current + 1) % count)}>
              <Icon name="right" size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
