import { getPixabayPhotos } from "@/app/_lib/pixabay";

// 생성된 슬라이드의 imageQuery → 사진 URL. 결과는 getPixabayPhotos에서 1시간 캐시된다.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (!q || q.length > 60) return Response.json({ error: "잘못된 검색어" }, { status: 400 });
  const photos = await getPixabayPhotos(3, q).catch(() => null);
  const p = photos?.[0];
  return Response.json({ url: p ? (p.srcLarge ?? p.src) : null });
}
