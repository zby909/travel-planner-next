import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Icon } from "@/components/icons";

// 归档记录、失效地址和无权访问的页面共用提示，不暴露内容是否存在。
export default function NotFound() {
  return (
    <AuthLayout name="旅行手记" subtitle="OUR TRAVEL JOURNAL" home>
      <p className="eyebrow">404</p>
      <h1 className="invite-title">没找到这一页</h1>
      <p className="muted-copy">请检查链接，或回到首页重新翻找。</p>
      <Link className="button button-dark" href="/"><Icon name="back" />回到首页</Link>
    </AuthLayout>
  );
}
