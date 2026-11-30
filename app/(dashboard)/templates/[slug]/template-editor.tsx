"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/app/_components/icons";
import { assignImages, SlideView } from "@/app/_components/slide";
import { FORMATS, type Slide, type Template } from "@/app/_lib/templates";
import { useSavedSlides } from "@/app/_lib/use-saved-slides";

function Presenter({
  slides,
  images,
  template,
  index,
  setIndex,
}: {
  slides: Slide[];
  images: (string | undefined)[];
  template: Template;
  index: number;
  setIndex: (i: number | null) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      else if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) setIndex(Math.min(index + 1, slides.length - 1));
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) setIndex(Math.max(index - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, slides.length, setIndex]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black" role="dialog" aria-label="발표 모드">
      <button
        className="w-[min(100vw,177.78vh)]"
        onClick={() => setIndex(Math.min(index + 1, slides.length - 1))}
        aria-label="다음 슬라이드"
      >
        <SlideView slide={slides[index]} theme={template.theme} image={images[index]} sizes="100vw" eager />
      </button>
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black/60 px-4 py-1.5 text-[12px] text-white backdrop-blur">
        <button onClick={() => setIndex(Math.max(index - 1, 0))} aria-label="이전">‹</button>
        {index + 1} / {slides.length}
        <button onClick={() => setIndex(Math.min(index + 1, slides.length - 1))} aria-label="다음">›</button>
        <button onClick={() => setIndex(null)} className="ml-2 text-white/70 hover:text-white">
          ESC 종료
        </button>
      </div>
    </div>
  );
}

export function TemplateEditor({ template, images }: { template: Template; images: string[] }) {
  // 수정할 때마다 이 브라우저에 자동 저장
  const { slides, isSaved, save, reset } = useSavedSlides(template.slug, template.slides);
  const [presenting, setPresenting] = useState<number | null>(null);
  // 되돌리기 시 contentEditable DOM을 새로 마운트하기 위한 키
  const [version, setVersion] = useState(0);
  const slideImages = assignImages(slides, images);
  const formatLabel = FORMATS.find((f) => f.value === template.format)?.label;

  const update = (i: number) => (patch: Partial<Slide>) => save(slides.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-[#eef0f5]">
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[#e3e6ee] bg-white px-4">
        <Link href="/templates" className="flex items-center gap-1.5 text-[12.5px] text-[#3b4260] hover:text-[#1d2547]">
          <Icon name="arrowLeft" size={15} />
          템플릿
        </Link>
        <span className="h-4 w-px bg-[#e3e6ee]" />
        <h1 className="text-[13.5px] font-bold text-[#1d2547]">{template.name}</h1>
        <span className="rounded bg-[#eef0f5] px-1.5 py-0.5 text-[11px] text-[#6b7290]">{formatLabel}</span>
        <span className="ml-3 hidden text-[11.5px] text-[#8a91a8] md:inline">
          {isSaved ? "✓ 이 브라우저에 자동 저장됨" : "텍스트를 클릭하면 바로 수정할 수 있어요"}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href={`/agents?template=${template.slug}`}
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#c9b8f5] px-3 text-[12.5px] font-semibold text-[#5b3fd6] hover:bg-[#f6f2ff]"
          >
            <Icon name="sparkles" size={13} />
            AI로 만들기
          </Link>
          <button
            disabled={!isSaved}
            onClick={() => {
              if (!confirm("저장된 수정 내용을 모두 지우고 원본으로 되돌릴까요?")) return;
              reset();
              setVersion((v) => v + 1);
            }}
            className="h-8 disabled:cursor-not-allowed disabled:opacity-40 rounded-full border border-[#e3e6ee] px-3 text-[12.5px] font-semibold text-[#1d2547] hover:bg-[#f4f6fa]"
          >
            되돌리기
          </button>
          <button
            onClick={() => setPresenting(0)}
            className="flex h-8 items-center gap-1.5 rounded-full bg-[linear-gradient(90deg,#0f1f6b_0%,#1d3fae_55%,#6aa0f0_100%)] px-3.5 text-[12.5px] font-semibold text-white hover:brightness-110"
          >
            <Icon name="play" size={12} />
            발표
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        <ol className="mx-auto flex max-w-[880px] flex-col gap-8">
          {slides.map((s, i) => (
            <li key={`${version}-${i}`} className="group relative">
              <span className="absolute -left-7 top-1 text-[11px] text-[#8a91a8]">{i + 1}</span>
              <div className="overflow-hidden rounded-xl bg-white shadow-[0_4px_20px_rgba(20,30,80,0.08)] ring-1 ring-black/5">
                <SlideView slide={s} theme={template.theme} image={slideImages[i]} sizes="880px" onChange={update(i)} />
              </div>
              <button
                onClick={() => setPresenting(i)}
                className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white opacity-0 transition group-hover:opacity-100"
              >
                <Icon name="play" size={10} />
                여기서 발표
              </button>
            </li>
          ))}
        </ol>
      </div>

      {presenting !== null && (
        <Presenter slides={slides} images={slideImages} template={template} index={presenting} setIndex={setPresenting} />
      )}
    </main>
  );
}
