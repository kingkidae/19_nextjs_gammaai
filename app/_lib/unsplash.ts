import { cacheLife } from "next/cache";
import type { MediaPhoto } from "./media";

type UnsplashPhoto = {
  id: string;
  width: number;
  height: number;
  color: string | null;
  alt_description: string | null;
  urls: { raw: string };
  user: { name: string; links: { html: string } };
};

// Unsplash 가이드라인: 작가/Unsplash 링크에 utm 파라미터를 붙여야 한다.
const UTM = "utm_source=gamma_clone&utm_medium=referral";

// 서버에서만 호출되므로 API 키는 클라이언트 번들에 포함되지 않는다.
export async function getUnsplashPhotos(perPage = 30): Promise<MediaPhoto[] | null> {
  "use cache";
  cacheLife("hours");

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return null;

  const res = await fetch(`https://api.unsplash.com/photos?per_page=${perPage}&order_by=popular`, {
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
  });
  // throw 하면 캐시되지 않으므로 다음 요청에서 다시 시도한다.
  if (!res.ok) throw new Error(`Unsplash API ${res.status}`);
  const data: UnsplashPhoto[] = await res.json();

  return data.map((p) => ({
    id: `unsplash-${p.id}`,
    source: "unsplash",
    // raw URL에 imgix 파라미터로 그리드용 크기를 지정 (Unsplash 권장 방식)
    src: `${p.urls.raw}&w=600&q=80&auto=format&fit=max`,
    width: p.width,
    height: p.height,
    alt: p.alt_description ?? `${p.user.name}의 사진`,
    author: p.user.name,
    authorUrl: `${p.user.links.html}?${UTM}`,
    color: p.color ?? undefined,
    unoptimized: true,
  }));
}
