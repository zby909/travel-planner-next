import "server-only";
import { prisma } from "./prisma";
import { visibleMemoryWhere } from "./content-visibility";
import { coverPosition, getPlaceImageUrl, getPlacePhotoUrl } from "./media";
import { getVisitDate, visitPhotoOrder } from "./place-visits";

export const photoFields = {
  filePath: true,
  mediaAsset: { select: { id: true, status: true, fileName: true, width: true, height: true } },
} as const;

// 首页与编辑室沿用同一更新顺序，只读取目录实际展示的字段与首图。
export async function getRecentVisits() {
  const visits = await prisma.travelMemory.findMany({
    where: visibleMemoryWhere,
    orderBy: [{ updatedAt: "desc" }, { place: { sortOrder: "asc" } }, { id: "asc" }],
    take: 4,
    select: {
      id: true, title: true, group: true, happenedAt: true, whenLabel: true,
      place: { select: { id: true, name: true, region: true, image: true, coverX: true, coverY: true } },
      photos: { orderBy: visitPhotoOrder, take: 1, select: photoFields },
    },
  });
  return visits.flatMap(visit => {
    const { place } = visit;
    if (!place) return [];
    const first = visit.photos[0] && getPlacePhotoUrl(visit.photos[0]);
    const placeId = encodeURIComponent(place.id);
    const visitId = encodeURIComponent(visit.id);
    return [{
      id: visit.id,
      name: place.name,
      subtitle: visit.title && visit.title !== place.name ? visit.title : place.region,
      date: getVisitDate(visit),
      group: visit.group,
      src: first || getPlaceImageUrl(place.image),
      position: first ? "center" : coverPosition(place),
      href: `/visited/${placeId}#visit-${visitId}`,
      editHref: `/admin/places/${placeId}?visit=${visitId}#place-journal`,
    }];
  });
}

// 只有成员主动选中的、仍在展示的相片可进入精选。
export async function getFeaturedPhotos() {
  const photos = await prisma.travelPhoto.findMany({
    where: { isFeatured: true, memory: visibleMemoryWhere },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    select: {
      ...photoFields, id: true, altText: true,
      memory: { select: { id: true, happenedAt: true, whenLabel: true, place: { select: { id: true, name: true } } } },
    },
  });
  return photos.flatMap(photo => {
    const src = getPlacePhotoUrl(photo);
    const place = photo.memory?.place;
    if (!src || !place || !photo.memory) return [];
    return [{
      id: photo.id, src, alt: photo.altText || `${place.name}旅行照片`, caption: photo.altText,
      width: photo.mediaAsset?.width, height: photo.mediaAsset?.height,
      href: `/visited/${encodeURIComponent(place.id)}#visit-${encodeURIComponent(photo.memory.id)}`,
      label: `${place.name} · ${getVisitDate(photo.memory).label}`,
    }];
  });
}
