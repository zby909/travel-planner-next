import Image from "next/image";
import Link from "next/link";
import { DestinationExplorer } from "@/components/destination-explorer";
import { HomeMemberPanel } from "@/components/home-member-panel";
import { Icon } from "@/components/icons";
import { PlacePhotoGallery } from "@/components/place-photo-gallery";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { needsInitialSetup } from "@/lib/auth";
import { visibleMemoryWhere } from "@/lib/content-visibility";
import { parseJsonArray } from "@/lib/format";
import { getFeaturedPhotos, getRecentVisits } from "@/lib/journal";
import { coverPosition, getDestinationCoverUrl, getPlaceImageUrl, photoPreviewUrl } from "@/lib/media";
import { visitGroupLabel } from "@/lib/place-visits";
import { prisma } from "@/lib/prisma";
import { getSiteContentAccess, requireSiteContentAccess } from "@/lib/site-access";
import { getGroupLabels, getSiteSettings } from "@/lib/site-settings";
import { JournalCover, type CoverPhoto } from "./journal-cover";
import styles from "./home-editorial.module.css";

export const dynamic = "force-dynamic";

// 未登录的私密空间保留通用标题。
export async function generateMetadata() {
  if (!(await getSiteContentAccess()).allowed) return {};
  const { siteName } = await getSiteSettings();
  return { title: siteName === "两个人的旅行手记" ? siteName : `${siteName}｜两个人的旅行手记` };
}

// 没有近期手记的旧档案仍可从地点封面或心愿单翻看照片。
async function fallbackCover(wish?: { id: string; title: string; imagePath: string | null }): Promise<CoverPhoto[]> {
  const place = await prisma.visitedPlace.findFirst({
    where: { isArchived: false, NOT: { image: { contains: "placeholder" } } },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { id: true, name: true, image: true, coverX: true, coverY: true },
  });
  if (place) return [{
    label: place.name, src: getPlaceImageUrl(place.image), position: coverPosition(place),
    href: `/visited/${encodeURIComponent(place.id)}`,
  }];
  if (!wish) return [];
  return [{
    label: wish.title, src: getDestinationCoverUrl(wish.id, wish.imagePath),
    href: `/destinations/${encodeURIComponent(wish.id)}`,
  }];
}

// 先验证访问权限，再并行读取手记目录和心愿单。
export default async function HomePage() {
  const user = await requireSiteContentAccess("/");
  const [settings, destinations, placeCount, visitCount, photoCount, featured, recent, showSetup] = await Promise.all([
    getSiteSettings(),
    prisma.destination.findMany({
      where: { isArchived: false }, orderBy: [{ rank: "asc" }, { id: "asc" }],
      select: {
        id: true, title: true, subtitle: true, imagePath: true, kind: true, typesJson: true,
        months: true, seasonsJson: true, days: true, pickBudget: true, currency: true, rank: true, vibe: true,
      },
    }),
    prisma.visitedPlace.count({ where: { isArchived: false } }),
    prisma.travelMemory.count({ where: visibleMemoryWhere }),
    prisma.travelPhoto.count({ where: { memory: visibleMemoryWhere } }),
    getFeaturedPhotos(),
    getRecentVisits(),
    !user && needsInitialSetup(),
  ]);

  const labels = getGroupLabels(settings);
  const wishes = destinations.map(({ typesJson, seasonsJson, ...item }) => ({
    ...item,
    types: parseJsonArray(typesJson), seasons: parseJsonArray(seasonsJson),
  }));
  const photos: CoverPhoto[] = featured.slice(0, 4).map(({ src, label, href }) => ({ src, label, href }));
  for (const visit of recent) {
    if (photos.length === 4) break;
    if (visit.src.includes("placeholder") || photos.some(item => item.src === visit.src)) continue;
    photos.push({ label: visit.name, src: visit.src, href: visit.href, position: visit.position });
  }
  const covers = photos.length ? photos : await fallbackCover(destinations.find(item => !item.imagePath?.includes("placeholder")));
  const firstStep = showSetup ? "/setup" : user ? "/admin/places/new" : "/login";
  const firstAction = showSetup ? "开始布置空间" : user ? "记录第一次旅行" : "登录写手记";

  return (
    <div id="top" className="travel-home">
      <SiteHeader brandName={settings.siteName} brandSubtitle={settings.siteSubtitle} />
      <main>
        <JournalCover photos={covers} startWithPhoto={featured.length > 0}>
          <h1 id="cover-title">
            两个人的<br />
            <span>旅行手记</span>
            <svg viewBox="0 0 66 62" fill="none" aria-hidden="true">
              <path d="M31 53C21 38 3 32 6 16c2-11 19-8 26 7C37 9 52 0 58 11c6 12-9 28-27 42Z" />
              <path d="M32 51C19 33 2 26 8 13M36 47c15-14 24-29 20-37" />
            </svg>
          </h1>
          {placeCount ? (
            <div className={styles.totals}>
              <Link href="/visited"><Icon name="pin" />{placeCount} 个地点</Link>
              <Link href="/visited#timeline"><Icon name="book" />{visitCount} 次到访</Link>
              {photoCount ? <Link href={featured.length ? "#featured" : "/visited"}><Icon name="camera" />{photoCount} 张照片</Link>
                : wishes.length > 0 && <a href="#destinations"><Icon name="heart" />{wishes.length} 个心愿</a>}
            </div>
          ) : <p className={styles.begin}>{showSetup ? "为两个人开一本旅行手记。" : "从第一次出发，写下我们的故事。"}</p>}
          <Link className="button button-dark" href={placeCount ? "/visited" : firstStep}>
            {placeCount ? "翻看足迹" : firstAction}<Icon name="arrow" size={20} />
          </Link>
        </JournalCover>
        {user && <HomeMemberPanel name={user.displayName} latestVisit={recent[0]} />}
        {recent.length > 0 && (
          <section className={`page-width ${styles.section}`} id="recent-visits" aria-labelledby="recent-title">
            <div className="journal-heading">
              <h2 id="recent-title"><Icon name="book" />最近手记</h2>
              <Link href="/visited#timeline">查看全部 <Icon name="arrow" /></Link>
            </div>
            <div className={styles.recent}>
              {recent.map(visit => (
                <Link className={styles.print} key={visit.id} href={visit.href}>
                  <div className={styles.visitImage}>
                    <Image src={photoPreviewUrl(visit.src, 960)} alt="" fill style={{ objectPosition: visit.position }}
                      sizes="(max-width: 760px) 44vw, 23vw" />
                  </div>
                  <div className={styles.caption}>
                    <h3>{visit.name}</h3>
                    <time dateTime={visit.date.dateTime}>{visit.date.label}</time>
                  </div>
                  <p>{visit.subtitle} · {visitGroupLabel(labels, visit.group)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {featured.length > 0 && (
          <section className={`page-width ${styles.section}`} id="featured" aria-labelledby="featured-title">
            <div className="journal-heading"><h2 id="featured-title"><Icon name="camera" />精选相片</h2></div>
            <PlacePhotoGallery placeName={settings.siteName} caption="首页精选" photos={featured} featured />
          </section>
        )}
        <section className={`page-width ${styles.section}`} id="destinations" aria-labelledby="wishlist-title">
          <div className="journal-heading">
            <h2 id="wishlist-title"><Icon name="heart" />想去的地方</h2>
            {user && wishes.length > 0 && <Link href="/admin/destinations/new"><Icon name="plus" />添加心愿</Link>}
          </div>
          {wishes.length ? <DestinationExplorer destinations={wishes} /> : (
            <div className="journal-empty" data-testid="empty-destinations">
              <p>还没有想去的地方。</p>
              <Link href={showSetup ? "/setup" : user ? "/admin/destinations/new" : "/login?next=/admin/destinations/new"}>
                {showSetup ? "先创建你们的空间" : "记下第一个目的地"} <Icon name="arrow" />
              </Link>
            </div>
          )}
        </section>
      </main>
      <SiteFooter name={settings.siteName} />
    </div>
  );
}
