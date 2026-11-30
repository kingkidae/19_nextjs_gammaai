import Image from "next/image";
import { Icon, type IconName } from "@/app/_components/icons";
import { interleave, type MediaPhoto } from "@/app/_lib/media";
import { getPixabayPhotos } from "@/app/_lib/pixabay";
import { getUnsplashPhotos } from "@/app/_lib/unsplash";

export const metadata = { title: "미디어 | Gamma" };

const pill =
  "flex items-center gap-1.5 rounded-full border border-[#e3e6ee] bg-white px-3.5 text-[13px] font-semibold text-[#1d2547] hover:bg-[#f4f6fa]";
const gradientPill =
  "flex items-center gap-1.5 rounded-full bg-[linear-gradient(90deg,#0f1f6b_0%,#1d3fae_55%,#6aa0f0_100%)] px-3.5 text-[13px] font-semibold text-white hover:brightness-110";

const libraryNav: { label: string; icon: IconName; active?: boolean }[] = [
  { label: "생성자: 나", icon: "user", active: true },
  { label: "그래픽", icon: "shapes" },
  { label: "즐겨찾기", icon: "star" },
];

function MediaSidebar() {
  return (
    <aside className="flex w-[256px] shrink-0 flex-col border-r border-[#e6e9f0] bg-[#f7f8fb] px-2.5 py-3">
      <h2 className="mb-2 px-1.5 text-[13.5px] font-bold text-[#1d2547]">미디어 라이브러리</h2>
      <nav className="flex flex-col gap-px">
        {libraryNav.map((it) => (
          <a
            key={it.label}
            href="#"
            className={`flex h-[30px] items-center gap-2.5 rounded-md px-2.5 text-[12.5px] text-[#1d2547] ${
              it.active ? "bg-[#dfe7f6]" : "hover:bg-black/5"
            }`}
          >
            <Icon name={it.icon} size={14} />
            {it.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

function Balloon() {
  return (
    <svg viewBox="0 0 160 140" className="h-[130px] w-[150px]" aria-hidden>
      <defs>
        <clipPath id="env">
          <ellipse cx="85" cy="52" rx="38" ry="46" />
        </clipPath>
      </defs>
      <ellipse cx="45" cy="38" rx="26" ry="12" fill="#eef0f4" />
      <g clipPath="url(#env)">
        {["#f39ab8", "#3fae7a", "#f6c7d6", "#d9558e", "#4f7fe0", "#c48ad8", "#f39ab8"].map((c, i) => (
          <rect key={i} x={47 + i * 11} y="0" width="11" height="100" fill={c} />
        ))}
      </g>
      <path d="M68 92 78 112M102 92 92 112" stroke="#8a6a5a" strokeWidth="1.2" />
      <rect x="78" y="110" width="14" height="10" rx="2" fill="#e0533d" />
      <ellipse cx="88" cy="124" rx="40" ry="14" fill="#f1f2f5" />
      <ellipse cx="66" cy="118" rx="18" ry="11" fill="#f6f7f9" />
      <ellipse cx="112" cy="118" rx="20" ry="12" fill="#eceef2" />
    </svg>
  );
}

function EmptyState({ missingKey }: { missingKey: boolean }) {
  return (
    <div className="flex flex-col items-center pt-14 text-center">
      <Balloon />
      <h2 className="mt-3 text-[27px] font-bold tracking-tight text-[#1d2547]">미디어 라이브러리를 시작해 보세요</h2>
      <p className="mt-1.5 text-[13px] text-[#3b4260]">
        그래픽이나 AI 이미지를 생성하고 미디어를 업로드하여 모든 콘텐츠를 한곳에 보관해 보세요
      </p>
      <div className="mt-5 flex gap-2">
        <button className={`${gradientPill} h-8`}>
          <Icon name="sparkles" size={15} />
          그래픽 만들기
        </button>
        <button className={`${pill} h-8`}>
          <Icon name="imageSmall" size={15} />
          AI 이미지 생성
        </button>
        <button className={`${pill} h-8`}>
          <Icon name="upload" size={15} />
          업로드
        </button>
      </div>
      {missingKey && (
        <p className="mt-6 text-[11.5px] text-[#8a91a8]">
          무료 이미지를 보려면 <code>.env.local</code>에 <code>PIXABAY_API_KEY</code> 또는 <code>UNSPLASH_ACCESS_KEY</code>를 설정하세요.
        </p>
      )}
    </div>
  );
}

const sources = {
  pixabay: { name: "Pixabay", url: "https://pixabay.com", color: "#00ab6b" },
  unsplash: { name: "Unsplash", url: "https://unsplash.com/?utm_source=gamma_clone&utm_medium=referral", color: "#111111" },
};

function PhotoGrid({ photos }: { photos: MediaPhoto[] }) {
  const used = [...new Set(photos.map((p) => p.source))];
  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 xl:columns-4 2xl:columns-5">
        {photos.map((p) => (
          <li
            key={p.id}
            className="group relative mb-3 break-inside-avoid overflow-hidden rounded-lg bg-[#eef0f4]"
            style={p.color ? { background: p.color } : undefined}
          >
            <Image
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              unoptimized={p.unoptimized}
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 20vw"
              className="h-auto w-full transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/55 via-transparent to-transparent p-2.5 opacity-0 transition-opacity group-hover:opacity-100">
              <p className="pointer-events-auto min-w-0 truncate text-[12px] text-white">
                <a href={p.authorUrl} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                  {p.author}
                </a>
                <span className="text-white/75">
                  {" "}
                  · {sources[p.source].name}
                </span>
              </p>
              <span className="pointer-events-auto ml-auto grid size-7 shrink-0 place-items-center rounded-full bg-white/90 text-[#1d2547]">
                <Icon name="star" size={14} />
              </span>
            </div>
          </li>
        ))}
      </ul>
      <p className="py-6 text-center text-[11.5px] text-[#8a91a8]">
        Images from{" "}
        {used.map((src, i) => (
          <span key={src}>
            {i > 0 && " · "}
            <a
              href={sources[src].url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:underline"
              style={{ color: sources[src].color }}
            >
              {sources[src].name}
            </a>
          </span>
        ))}
      </p>
    </>
  );
}

export default async function MediaImagesPage() {
  // API 실패 시 페이지를 깨뜨리지 않고 빈 상태를 보여준다.
  // 소스별로 독립 처리: 한쪽이 실패해도 다른 쪽 이미지는 보여준다.
  const [pixabay, unsplash] = await Promise.all([
    getPixabayPhotos().catch(() => null),
    getUnsplashPhotos().catch(() => null),
  ]);
  const photos = interleave(pixabay ?? [], unsplash ?? []);
  const missingKey = !process.env.PIXABAY_API_KEY && !process.env.UNSPLASH_ACCESS_KEY;

  return (
    <>
      <MediaSidebar />
      <main className="min-w-0 flex-1 overflow-y-auto bg-white px-5 pt-5">
        <h1 className="flex items-center gap-2 text-[14px] font-bold text-[#1d2547]">
          <Icon name="imageSmall" size={16} />
          미디어
        </h1>
        <p className="mt-1.5 text-[13px] text-[#3b4260]">업로드하거나 생성한 모든 미디어를 여기에서 찾아보세요.</p>

        <div className="mt-4 flex gap-2">
          <button className={`${gradientPill} h-[31px]`}>
            <Icon name="plus" size={15} />
            새로 만들기
            <span className="rounded bg-white/90 px-1 text-[9px] font-bold text-[#1d3fae]">AI</span>
            <Icon name="chevronDown" size={14} />
          </button>
          <button className={`${pill} h-[31px]`}>
            <Icon name="upload" size={14} />
            업로드
          </button>
        </div>

        {/* 에이전트 검색 안내 카드 */}
        <div className="mt-5 flex items-center rounded-lg bg-[linear-gradient(90deg,#3b5bd8,#8fb0f5,#3b5bd8)] p-[1.5px] shadow-[0_2px_10px_rgba(60,90,200,0.12)]">
          <div className="flex w-full items-center rounded-[7px] bg-[linear-gradient(90deg,#ffffff,#f7f9ff)] px-3.5 py-3">
            <div>
              <p className="text-[13.5px] font-bold text-[#1d2547]">Gamma 에이전트로 미디어를 검색해 보세요</p>
              <p className="mt-0.5 text-[11.5px] text-[#4b5270]">생성하는 동안 저장된 이미지를 찾아 재사용하려면 Plus 요금제로 업그레이드 해주세요.</p>
            </div>
            <button className={`${pill} ml-auto h-8 shrink-0`}>Plus 요금제로 업그레이드</button>
          </div>
        </div>

        {/* 필터 */}
        <div className="mt-5 flex items-center gap-5 px-2.5">
          {["모든 소스", "모든 미디어 유형", "모든 생성 유형"].map((f) => (
            <button key={f} className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1d2547]">
              {f}
              <Icon name="chevronDown" size={14} />
            </button>
          ))}
          <button aria-label="정렬" className="ml-auto text-[#3b4260]">
            <Icon name="sort" size={15} />
          </button>
          <button className={`${pill} h-[28px] px-2.5 text-[12px]`}>
            <Icon name="checkCircle" size={14} />
            미디어 선택
          </button>
        </div>

        <div className="mt-5">
          {photos.length ? <PhotoGrid photos={photos} /> : <EmptyState missingKey={missingKey} />}
        </div>
      </main>
    </>
  );
}
