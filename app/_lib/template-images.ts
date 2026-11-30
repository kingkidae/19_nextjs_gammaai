import { getPixabayPhotos } from "./pixabay";
import type { Template } from "./templates";

// 서버 전용: 템플릿 슬라이드에 쓸 사진 URL 목록. 키가 없거나 실패하면 빈 배열(그라데이션으로 대체).
export async function getTemplateImages(t: Template): Promise<string[]> {
  const photos = await getPixabayPhotos(5, t.imageQuery).catch(() => null);
  return photos?.map((p) => p.srcLarge ?? p.src) ?? [];
}
