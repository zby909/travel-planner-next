import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { inspectPartnerInvite } from "@/lib/partner-invite";
import { getSiteSettings } from "@/lib/site-settings";
import { AcceptInviteForm } from "./invite-form";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "接受邀请｜两个人的旅行手记",
  robots: { index: false, follow: false },
};

// 伴侣邀请落地页：仅当一次性邀请有效且仍有空余名额时允许创建第二个账号。
export default async function PartnerInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invite, settings] = await Promise.all([inspectPartnerInvite(token), getSiteSettings()]);
  const hideBrand = !invite && settings.visibility === "PRIVATE";

  return (
    <AuthLayout name={hideBrand ? "旅行手记" : settings.siteName} subtitle={hideBrand ? "PRIVATE TRAVEL JOURNAL" : settings.siteSubtitle}>
      {invite ? (
        <>
          <h1 className="invite-title">{invite.inviterName} 邀请你一起写旅行手记</h1>
          <p className="muted-copy">设置自己的账号和密码，和对方一起整理旅行照片与手记。邀请仅可使用一次。</p>
          <AcceptInviteForm token={token} defaultDisplayName={invite.suggestedName || settings.secondaryMemberName} />
        </>
      ) : (
        <>
          <h1 className="invite-title">邀请链接已失效</h1>
          <p className="muted-copy">链接在发出 24 小时后或使用一次后失效。请让对方在「成员与邀请」里重新生成链接。</p>
          <Link className="button button-dark" href="/login">前往登录页</Link>
        </>
      )}
    </AuthLayout>
  );
}
