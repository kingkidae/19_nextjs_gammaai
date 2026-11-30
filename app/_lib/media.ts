// 여러 무료 이미지 API의 응답을 하나의 형태로 맞춘 타입
export type MediaPhoto = {
  id: string;
  source: "pixabay" | "unsplash";
  src: string;
  srcLarge?: string; // 슬라이드 전체화면 등 큰 화면용 고해상도
  width: number;
  height: number;
  alt: string;
  author: string;
  authorUrl: string;
  color?: string;
  // Unsplash는 hotlink 의무라 next/image 최적화(프록시)를 거치지 않는다.
  unoptimized?: boolean;
};

export function interleave<T>(...lists: T[][]): T[] {
  const out: T[] = [];
  for (let i = 0; i < Math.max(0, ...lists.map((l) => l.length)); i++) {
    for (const l of lists) if (i < l.length) out.push(l[i]);
  }
  return out;
}
