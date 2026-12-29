import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Icon } from "@/components/icons";
import { redirect } from "next/navigation";
import { getCurrentUser, needsInitialSetup } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { safeInternalPath } from "@/lib/safe-redirect";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "成员登录｜两个人的旅行手记", robots: { index: false, follow: false } };

// 空实例先布置空间，已有成员登录后回到原来的页面。
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; changed?: string; next?: string }> }) {
  const query = await searchParams;
  const nextPath = safeInternalPath(query.next);
  const [user, settings, needsSetup] = await Promise.all([getCurrentUser(), getSiteSettings(), needsInitialSetup()]);
  if (needsSetup) redirect("/setup");
  if (user && ["ADMIN", "EDITOR"].includes(user.role)) redirect(nextPath);
  const isPublic = settings.visibility === "PUBLIC";
  return (
    <AuthLayout name={isPublic ? settings.siteName : "旅行手记"} subtitle={isPublic ? settings.siteSubtitle : "PRIVATE TRAVEL JOURNAL"} home={isPublic}>
      <h1>欢迎回来</h1>
      <p className="muted-copy">{isPublic ? "登录编辑室，继续写你们的旅行手记。" : "这是你们的私人手记，请登录后翻看。"}</p>
      {query.changed === "1" && <p className="form-success" role="status">密码已更新，请使用新密码登录。</p>}
      <LoginForm error={query.error} next={nextPath} />
      {isPublic && <Link className="source-link" href="/"><Icon name="back" size={16} />回到首页</Link>}
    </AuthLayout>
  );
}
