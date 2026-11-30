import { cacheLife } from "next/cache";
import type { MediaPhoto } from "./media";

type PixabayPhoto = {
  id: number;
  tags: string;
  webformatURL: string;
  webformatWidth: number;
  webformatHeight: number;
  largeImageURL: string;
  user: string;
  userURL: string;
};

// 서버에서만 호출되므로 API 키는 클라이언트 번들에 포함되지 않는다.
// q가 없으면 에디터 추천, 있으면 키워드 검색(가로 사진). per_page 최소값은 3.
export async function getPixabayPhotos(perPage = 30, q?: string): Promise<MediaPhoto[] | null> {
  "use cache";
  // Pixabay 정책: 요청 결과를 캐시할 것 (webformatURL은 24시간 후 만료)
  cacheLife("hours");

  const key = process.env.PIXABAY_API_KEY;
  if (!key) return null;

  const params = new URLSearchParams({
    key,
    image_type: "photo",
    safesearch: "true",
    per_page: String(Math.max(3, perPage)),
    ...(q ? { q, orientation: "horizontal" } : { editors_choice: "true" }),
  });
  const res = await fetch(`https://pixabay.com/api/?${params}`);
  // throw 하면 캐시되지 않으므로 다음 요청에서 다시 시도한다.
  if (!res.ok) throw new Error(`Pixabay API ${res.status}`);
  const data: { hits: PixabayPhoto[] } = await res.json();

  return data.hits.map((p) => ({
    id: `pixabay-${p.id}`,
    source: "pixabay",
    src: p.webformatURL,
    srcLarge: p.largeImageURL,
    width: p.webformatWidth,
    height: p.webformatHeight,
    alt: p.tags,
    author: p.user,
    authorUrl: p.userURL,
  }));
}
