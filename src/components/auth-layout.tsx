import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { JournalBrand } from "./icons";
import "./auth-layout.css";
import "./forms.css";

type Props = {
  name: string;
  subtitle: string;
  home?: boolean;
  children: ReactNode;
};

// 登录、初始化和邀请共用一张插画。访客界面只加载随应用分发的素材。
export function AuthLayout({ name, subtitle, home, children }: Props) {
  const brand = <JournalBrand name={name} subtitle={subtitle} />;
  return (
    <main className="auth-screen">
      <div className="auth-landscape">
        <Image src="/images/coastal-railway.webp" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" preload />
        {home ? <Link className="brand" href="/">{brand}</Link> : <div className="brand">{brand}</div>}
      </div>
      <div className="auth-card">{children}</div>
    </main>
  );
}
