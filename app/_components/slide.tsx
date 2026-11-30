import Image from "next/image";
import type { CSSProperties, ElementType } from "react";
import type { Slide, Theme } from "../_lib/templates";

type EditFn = (patch: Partial<Slide>) => void;

// onChange가 있으면 contentEditable로 편집 가능, 없으면 일반 텍스트
function T({
  as: Tag = "p",
  value,
  onChange,
  className = "",
  style,
}: {
  as?: ElementType;
  value: string;
  onChange?: (v: string) => void;
  className?: string;
  style?: CSSProperties;
}) {
  if (!onChange) return <Tag className={className} style={style}>{value}</Tag>;
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      // Enter는 줄바꿈 대신 편집 종료 (contentEditable이 만드는 <div>로 React 텍스트 노드가 어긋나는 것 방지)
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const v = e.currentTarget.innerText.trim();
        if (v !== value) onChange(v);
      }}
      className={`${className} -m-[0.3cqw] rounded-[0.4cqw] p-[0.3cqw] outline-none hover:bg-black/5 focus:ring-2 focus:ring-[#4b6bfb]`}
      style={style}
    >
      {value}
    </Tag>
  );
}

function Photo({ src, sizes, theme, eager }: { src?: string; sizes: string; theme: Theme; eager?: boolean }) {
  if (!src) {
    return <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${theme.accent}, ${theme.muted})` }} />;
  }
  return <Image src={src} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />;
}

export function SlideView({
  slide,
  theme,
  image,
  sizes = "50vw",
  eager,
  onChange,
}: {
  slide: Slide;
  theme: Theme;
  image?: string;
  sizes?: string;
  eager?: boolean; // 발표 모드처럼 즉시 보여야 할 때 지연 로딩 해제
  onChange?: EditFn;
}) {
  const edit = (key: "title" | "subtitle") => (onChange ? (v: string) => onChange({ [key]: v }) : undefined);
  const font = theme.serif ? "font-serif" : "font-sans";
  const muted = { color: theme.muted };

  let body: React.ReactNode;
  switch (slide.layout) {
    case "cover":
      body = (
        <div className="grid h-full grid-cols-2">
          <div className="flex flex-col justify-center p-[6cqw]">
            <span className="mb-[2.4cqw] h-[0.6cqw] w-[6cqw]" style={{ background: theme.accent }} />
            <T as="h1" value={slide.title} onChange={edit("title")} className="text-[5.4cqw] font-bold leading-[1.15]" />
            {slide.subtitle && <T value={slide.subtitle} onChange={edit("subtitle")} className="mt-[2.2cqw] text-[1.9cqw] leading-[1.5]" style={muted} />}
          </div>
          <div className="relative">
            <Photo src={slide.image ? image : undefined} sizes={sizes} theme={theme} eager={eager} />
          </div>
        </div>
      );
      break;

    case "bullets":
      body = (
        <div className={`grid h-full ${slide.image ? "grid-cols-[38%_1fr]" : "grid-cols-1"}`}>
          {slide.image && (
            <div className="relative">
              <Photo src={image} sizes={sizes} theme={theme} eager={eager} />
            </div>
          )}
          <div className="flex flex-col justify-center p-[6cqw]">
            <T as="h2" value={slide.title} onChange={edit("title")} className="text-[3.8cqw] font-bold leading-[1.2]" />
            <ul className="mt-[3cqw] flex flex-col gap-[1.6cqw]">
              {slide.bullets?.map((b, i) => (
                <li key={i} className="flex items-start gap-[1.4cqw] text-[2cqw] leading-[1.45]">
                  <span className="mt-[0.75cqw] size-[0.9cqw] shrink-0 rounded-full" style={{ background: theme.accent }} />
                  <T
                    as="span"
                    value={b}
                    onChange={onChange && ((v) => onChange({ bullets: slide.bullets!.map((x, j) => (j === i ? v : x)) }))}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
      break;

    case "stats":
      body = (
        <div className="flex h-full flex-col justify-center p-[6cqw]">
          <T as="h2" value={slide.title} onChange={edit("title")} className="text-[3.8cqw] font-bold" />
          <div className="mt-[4cqw] grid grid-cols-3 gap-[2cqw]">
            {slide.stats?.map((s, i) => {
              const set = (k: "value" | "label") =>
                onChange && ((v: string) => onChange({ stats: slide.stats!.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
              return (
                <div key={i} className="rounded-[1.2cqw] p-[3cqw]" style={{ background: `color-mix(in srgb, ${theme.fg} 7%, transparent)` }}>
                  <T value={s.value} onChange={set("value")} className="text-[5.2cqw] font-bold leading-none" style={{ color: theme.accent }} />
                  <T value={s.label} onChange={set("label")} className="mt-[1.4cqw] text-[1.7cqw]" style={muted} />
                </div>
              );
            })}
          </div>
        </div>
      );
      break;

    case "quote":
      body = (
        <div
          className="relative flex h-full flex-col items-center justify-center p-[8cqw] text-center"
          style={{ background: theme.accent, color: theme.accentFg }}
        >
          {slide.image && image && (
            <>
              <Photo src={image} sizes={sizes} theme={theme} eager={eager} />
              <div className="absolute inset-0 bg-black/50" />
            </>
          )}
          <div className={`relative ${slide.image && image ? "text-white" : ""}`}>
            <T as="blockquote" value={slide.title} onChange={edit("title")} className="text-[4cqw] font-bold leading-[1.35]" />
            {slide.subtitle && <T value={slide.subtitle} onChange={edit("subtitle")} className="mt-[2.4cqw] text-[1.7cqw] opacity-80" />}
          </div>
        </div>
      );
      break;

    case "closing":
      body = (
        <div className="flex h-full flex-col items-center justify-center p-[8cqw] text-center" style={{ background: theme.accent, color: theme.accentFg }}>
          <T as="h2" value={slide.title} onChange={edit("title")} className="text-[5cqw] font-bold leading-[1.2]" />
          {slide.subtitle && <T value={slide.subtitle} onChange={edit("subtitle")} className="mt-[2cqw] text-[2cqw] opacity-85" />}
        </div>
      );
      break;
  }

  return (
    <div className="@container aspect-video w-full overflow-hidden">
      <div className={`relative h-full w-full ${font}`} style={{ background: theme.bg, color: theme.fg }}>
        {body}
      </div>
    </div>
  );
}

// 슬라이드별로 image: true인 것만 순서대로 사진을 배정
export function assignImages(slides: Slide[], images: string[]) {
  let n = 0;
  return slides.map((s) => (s.image && images.length ? images[n++ % images.length] : undefined));
}
