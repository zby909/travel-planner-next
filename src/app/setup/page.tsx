import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth-layout";
import { needsInitialSetup } from "@/lib/auth";
import { SetupForm } from "./setup-form";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "首次布置｜两个人的旅行手记",
  robots: { index: false, follow: false },
};

// 空白实例首次打开时展示一站式初始化向导；已有账号后立即失效并跳转登录页。
export default async function SetupPage() {
  if (!(await needsInitialSetup())) redirect("/login");

  return (
    <AuthLayout name="下一站" subtitle="THE NEXT JOURNEY">
      <h1>开启旅行手记</h1>
      <p className="muted-copy">先创建你的管理员账号，稍后可在编辑室邀请另一半。</p>
      <SetupForm />
    </AuthLayout>
  );
}
