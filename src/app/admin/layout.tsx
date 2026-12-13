import Link from "next/link";
import "@/components/forms.css";
import "../studio.css";
import { JournalBrand, Icon } from "@/components/icons";
import { requireEditor } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";
import { getSiteSettings } from "@/lib/site-settings";
import { AdminNavigation } from "./admin-navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "编辑室｜两个人的旅行手记", robots: { index: false, follow: false } };

// 成员共用编辑室，按角色提供导航与退出入口。
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([requireEditor(), getSiteSettings()]);
  return (
    <div className="admin-shell">
      <aside className="admin-bar">
        <Link className="brand" href="/admin"><JournalBrand name={settings.siteName} subtitle="旅行编辑室" /></Link>
        <AdminNavigation role={user.role} />
        <div className="admin-side-footer">
          <Link href="/" className="admin-public-link"><Icon name="back" size={16} />回到首页</Link>
          <div className="admin-identity"><span>{user.displayName}<small>{user.role === "ADMIN" ? "管理员" : "编辑者"}</small></span><form action={logoutAction}><button type="submit" className="admin-signout">退出</button></form></div>
        </div>
      </aside>
      <div className="admin-body">{children}</div>
    </div>
  );
}
