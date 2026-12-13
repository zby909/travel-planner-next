import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Icon } from "@/components/icons";
import { PlacePhotoGallery } from "@/components/place-photo-gallery";
import "./guide.css";
import { formatMoney, parseJsonArray } from "@/lib/format";
import { CoverPreview } from "@/components/destination-photo-lightbox";
import { destinationImages } from "@/lib/media";
import { getSiteSettings } from "@/lib/site-settings";
import { getSiteContentAccess, requireSiteContentAccess } from "@/lib/site-access";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

// 仅在允许访问公开内容或已登录成员查看时返回目的地名称，避免私密模式泄露标题。
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const access = await getSiteContentAccess();
  if (!access.allowed) {
    return { title: "目的地计划｜我们的旅行手记" };
  }
  const { id } = await params;
  const [destination, settings] = await Promise.all([
    prisma.destination.findUnique({ where: { id, isArchived: false }, select: { title: true, subtitle: true } }),
    getSiteSettings(),
  ]);
  if (!destination) return { title: `想去的地方｜${settings.siteName}` };
  return {
    title: `${destination.title}｜${settings.siteName}`,
    description: `${destination.subtitle} · 路线灵感、出行季节与两人旅行预算。`,
  };
}

// 以公开的心愿资料展示路线、花费估算和逐日攻略。
export default async function DestinationPage({ params }: PageProps) {
  const { id } = await params;
  const member = await requireSiteContentAccess(`/destinations/${encodeURIComponent(id)}`);
  const [destination, settings] = await Promise.all([
    prisma.destination.findUnique({
      where: { id, isArchived: false },
      include: {
        guide: { include: { days: { orderBy: { sortOrder: "asc" } } } },
      },
    }),
    getSiteSettings(),
  ]);
  if (!destination) notFound();

  const budget = [
    ["餐饮", destination.budgetFood],
    ["住宿", destination.budgetAccommodation],
    ["交通", destination.budgetTransport],
    ["其它", destination.budgetOther],
  ] as const;
  const route = parseJsonArray(destination.routeJson);
  const spots = parseJsonArray(destination.spotsJson);
  const types = parseJsonArray(destination.typesJson);
  const seasons = parseJsonArray(destination.seasonsJson).filter(Boolean);
  const encodedId = encodeURIComponent(destination.id);
  const images = destinationImages(destination.id, destination.imagePath);
  const hasBudget = destination.pickBudget > 0 || destination.minBudget > 0 || destination.maxBudget > 0;

  return (
    <div id="top" className="travel-detail">
      <SiteHeader brandName={settings.siteName} brandSubtitle={settings.siteSubtitle} />
      <main>
        <section className="guide-cover page-width" aria-labelledby="story-cover-title">
          <div className="guide-intro">
            <Link href="/#destinations"><Icon name="back" size={17} />返回心愿单</Link>
            <h1 id="story-cover-title">{destination.title}</h1>
            <p>{destination.subtitle}</p>
            {destination.vibe && <p>{destination.vibe}</p>}
            {member && <Link href={`/admin/destinations/${encodedId}`}><Icon name="pen" size={16} />编辑心愿</Link>}
          </div>
          <div className="guide-photo">
            <Image src={images[0]} alt={`${destination.title}的代表风景`}
              fill preload sizes="(max-width: 760px) 100vw, 53vw" />
            <CoverPreview title={destination.title} images={images} />
          </div>
        </section>
        <div className="story-keyfacts page-width">
          <div><span>推荐季节</span><strong>{destination.months || "待确定"}</strong></div>
          <div><span>建议天数</span><strong>{destination.days || "待规划"}</strong></div>
          <div><span>旅行风格</span><strong>{types.join(" · ") || destination.kind}</strong></div>
          <div><span>双人参考预算</span><strong>{destination.pickBudget ? formatMoney(destination.pickBudget, destination.currency) : "预算待估算"}</strong></div>
        </div>

        <section className="detail-layout page-width">
          <div className="detail-main">
            {destination.reason && <>
              <h2>想去的理由</h2>
              <p className="lead-copy">{destination.reason}</p>
            </>}
            {images.length > 1 && (
              <PlacePhotoGallery placeName={destination.title} caption="目的地风景" photos={images.slice(1).map((src, index) => ({
                id: src, src, alt: `${destination.title}的风景 ${index + 2}`,
              }))} />
            )}
            {destination.guide && (
              <section className="guide-section">
                <div className="section-heading compact-heading"><h2>行程攻略</h2><span>{destination.days}</span></div>
                <p className="body-copy">{destination.guide.intro}</p>
                <div className="guide-notes">
                  <div><strong>节奏建议</strong><p>{destination.guide.pace}</p></div>
                  <div><strong>住宿建议</strong><p>{destination.guide.stay}</p></div>
                  <div><strong>交通建议</strong><p>{destination.guide.transport}</p></div>
                </div>
                <div className="day-list">
                  {destination.guide.days.map((day) => (
                    <article className="day-item" key={day.id}>
                      <span className="day-index">{day.day}</span>
                      <div><h3>{day.title}</h3><p>{day.detail}</p></div>
                    </article>
                  ))}
                </div>
              </section>
            )}
            {(route.length > 0 || spots.length > 0) && (
              <section className="route-section">
                <h2>路线灵感</h2>
                {route.length > 0 && <ol className="route-list">{route.map((item, index) => <li key={`${index}-${item}`}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}</ol>}
                {spots.length > 0 && <p className="spot-note">重点想去：{spots.join(" · ")}</p>}
              </section>
            )}
          </div>

          <aside className="detail-aside">
            <section className="budget-panel">
              <p className="eyebrow">双人参考预算</p>
              <h2>{destination.pickBudget ? formatMoney(destination.pickBudget, destination.currency) : "预算待估算"}</h2>
              {hasBudget ? <>
                {destination.minBudget > 0 && destination.maxBudget > 0 && <p className="muted-copy">预计 {formatMoney(destination.minBudget, destination.currency)} 至 {formatMoney(destination.maxBudget, destination.currency)}</p>}
                <div className="budget-breakdown">
                  {budget.map(([label, value]) => <div key={label}><span>{label}</span><strong>{formatMoney(value, destination.currency)}</strong></div>)}
                </div>
              </> : <p className="muted-copy">暂未填写详细预算分项。</p>}
            </section>

            <section className="season-panel">
              <p className="eyebrow">出行季节</p>
              <h3>{destination.months || "待确定"}</h3>
              <div className="tag-row">{seasons.map((season, index) => <span className="tag" key={`${index}-${season}`}>{season.endsWith("季") ? season : `${season}季`}</span>)}</div>
            </section>
          </aside>
        </section>
      </main>
      <SiteFooter name={settings.siteName} />
    </div>
  );
}
