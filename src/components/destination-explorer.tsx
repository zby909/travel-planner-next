"use client";

import Image from "next/image";
import { Icon } from "./icons";
import "./wishlist.css";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CoverPreview } from "@/components/destination-photo-lightbox";
import { formatMoney } from "@/lib/format";
import { destinationImages, photoPreviewUrl } from "@/lib/media";

const SEASON_ORDER: Record<string, number> = { 春: 0, 夏: 1, 秋: 2, 冬: 3 };

// 仅合并四季的长短写法，其他自定义季节名称保持原样。
function normalizeSeason(value: string) {
  return value.replace(/^([春夏秋冬])季$/, "$1");
}

export type DestinationExplorerItem = {
  id: string;
  title: string;
  subtitle: string;
  imagePath: string | null;
  kind: string;
  types: string[];
  months: string;
  seasons: string[];
  days: string;
  pickBudget: number;
  currency: string;
  rank: number;
  vibe: string;
};

// 从天数描述中提取排序值，无法识别的项排在末尾。
function durationInDays(value: string): number {
  const match = value.match(/\d+/);
  return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
}

// 仅在当前页面筛选心愿，同一币种下可对比预算。
export function DestinationExplorer({ destinations }: { destinations: DestinationExplorerItem[] }) {
  const [kind, setKind] = useState("全部");
  const [season, setSeason] = useState("全部");
  const [budget, setBudget] = useState(0);
  const [sort, setSort] = useState("recommend");
  const kindFilters = useMemo(() => [
    { label: "全部旅程", value: "全部" },
    ...[...new Set(destinations.flatMap(item => item.types.length ? item.types : [item.kind]).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "zh-CN")).map(value => ({ label: value, value })),
  ], [destinations]);
  const seasonFilters = useMemo(() =>
    [...new Set(destinations.flatMap(item => item.seasons).filter(Boolean).map(normalizeSeason))]
      .sort((a, b) => (SEASON_ORDER[a] ?? 99) - (SEASON_ORDER[b] ?? 99) || a.localeCompare(b, "zh-CN")),
  [destinations]);
  const currencies = [...new Set(destinations.filter(item => item.pickBudget > 0).map(item => item.currency))];
  const comparableCurrency = currencies.length === 1 ? currencies[0] : null;
  const budgetOptions = useMemo(() => {
    const values = destinations.map(item => item.pickBudget).filter(value => value > 0).sort((a, b) => a - b);
    if (values.length === 0) return [];
    return [...new Set([0.25, 0.5, 0.75, 1].map(ratio => values[Math.min(values.length - 1, Math.ceil(values.length * ratio) - 1)]))];
  }, [destinations]);

  const visibleDestinations = useMemo(() => {
    const filtered = destinations.filter(item =>
      (kind === "全部" || (item.types.length ? item.types : [item.kind]).includes(kind)) &&
      (season === "全部" || item.seasons.some(value => normalizeSeason(value) === season)) &&
      (!comparableCurrency || budget === 0 || (item.pickBudget > 0 && item.pickBudget <= budget))
    );
    filtered.sort((a, b) => {
      if (sort === "cheap" && comparableCurrency) return (a.pickBudget || Number.MAX_SAFE_INTEGER) - (b.pickBudget || Number.MAX_SAFE_INTEGER);
      if (sort === "short") return durationInDays(a.days) - durationInDays(b.days);
      return a.rank - b.rank;
    });
    return filtered;
  }, [destinations, kind, season, budget, sort, comparableCurrency]);

  // 清空用户筛选并恢复数据库的原始顺序。
  function resetFilters() {
    setKind("全部");
    setSeason("全部");
    setBudget(0);
    setSort("recommend");
  }

  return (
    <div className="editorial-explorer">
      <div className="editorial-filter">
        <div className="editorial-filter-types" role="group" aria-label="按旅行类型筛选">
          {kindFilters.map(option => (
            <button key={option.value} type="button" className={kind === option.value ? "is-active" : ""} aria-pressed={kind === option.value} onClick={() => setKind(option.value)}>{option.label}</button>
          ))}
        </div>
        <div className="editorial-filter-options">
          <label><span className="sr-only">按季节筛选</span><select value={season} onChange={event => setSeason(event.target.value)}><option value="全部">所有季节</option>{seasonFilters.map(value => <option value={value} key={value}>{Object.hasOwn(SEASON_ORDER, value) ? `${value}季` : value}</option>)}</select></label>
          {comparableCurrency && <label><span className="sr-only">按预算筛选</span><select value={budget} onChange={event => setBudget(Number(event.target.value))}><option value={0}>预算不限</option>{budgetOptions.map(value => <option value={value} key={value}>≤ {formatMoney(value, comparableCurrency)}</option>)}</select></label>}
          <label><span className="sr-only">排序方式</span><select value={sort === "cheap" && !comparableCurrency ? "recommend" : sort} onChange={event => setSort(event.target.value)}><option value="recommend">默认排序</option>{comparableCurrency && <option value="cheap">预算由低到高</option>}<option value="short">天数由少到多</option></select></label>
        </div>
      </div>
      <div className="editorial-index-meta"><span role="status">{visibleDestinations.length} 个目的地</span>{(kind !== "全部" || season !== "全部" || budget !== 0 || sort !== "recommend") && <button type="button" onClick={resetFilters}>重置条件 ↺</button>}</div>
      {visibleDestinations.length > 0 ? (
        <div className="editorial-destination-grid">
          {visibleDestinations.map(item => {
            const images = destinationImages(item.id, item.imagePath);
            const href = `/destinations/${encodeURIComponent(item.id)}`;
            return (
              <article className="editorial-destination" key={item.id}>
                <div className="wish-cover">
                  <Link className="wish-image" href={href} aria-label={`查看${item.title}的旅行计划`}>
                    <Image src={photoPreviewUrl(images[0], 960)}
                      alt={`${item.title}的代表风景`} fill sizes="(max-width: 700px) 90vw, 30vw" />
                  </Link>
                  <CoverPreview title={item.title} images={images} />
                </div>
                <div className="wish-copy">
                  <div className="wish-meta">
                    <span>{item.kind}</span>
                    <span>{[item.months, item.days].filter(Boolean).join(" · ")}</span>
                  </div>
                  <h3><Link href={href}>{item.title}<Icon name="arrow" /></Link></h3>
                  <p>{item.subtitle}</p>
                  {item.vibe && <p className="wish-note">{item.vibe}</p>}
                  {item.pickBudget > 0 && (
                    <div className="wish-budget">
                      <span>双人预算 · {item.currency}</span><strong>{formatMoney(item.pickBudget, item.currency)}</strong>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="journal-empty" data-testid="empty-destinations">
          <p>没有符合条件的目的地。</p>
          <button type="button" onClick={resetFilters}>查看全部目的地 ↗</button>
        </div>
      )}
    </div>
  );
}
