import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "两个人的旅行手记",
  description: "记录去过的地方，也收藏未来想一起去的风景。",
};

// 设置整本旅行手记的语言与页面滚动行为。
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
