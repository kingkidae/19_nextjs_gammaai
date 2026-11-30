"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ProgressPill } from "@/app/_components/agent-ui";
import { Icon, type IconName } from "@/app/_components/icons";
import { SlideView } from "@/app/_components/slide";
import { streamAgent } from "@/app/_lib/agent-client";
import { parseSlideLines } from "@/app/_lib/agent-parse";
import { updateDoc, useDoc } from "@/app/_lib/docs";
import { getTemplate, templates, type Slide } from "@/app/_lib/templates";
import { useImages } from "@/app/_lib/use-images";

const tools: { label: string; icon: IconName }[] = [
  { label: "블록 추가", icon: "grid" },
  { label: "텍스트", icon: "doc" },
  { label: "이미지", icon: "imageSmall" },
  { label: "도형", icon: "shapes" },
  { label: "레이아웃", icon: "webpage" },
  { label: "다이어그램", icon: "layers" },
  { label: "차트", icon: "chart" },
  { label: "동영상", icon: "video" },
  { label: "임베드", icon: "code" },
  { label: "양식", icon: "list" },
];

const noop = () => () => {};

export function DocEditor({ id }: { id: string }) {
  const doc = useDoc(id);
  // 서버/hydration 중에는 false → "문서 없음"을 잘못 보여주지 않기 위함
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [active, setActive] = useState(0);
  const started = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const slideRefs = useRef<(HTMLLIElement | null)[]>([]);

  const theme = (getTemplate(doc?.templateSlug ?? "") ?? templates[0]).theme;
  const images = useImages(doc?.slides.map((s) => s.imageQuery) ?? []);

  async function generate() {
    if (!doc) return;
    setError(null);
    updateDoc(id, (d) => ({ ...d, slides: [], status: "generating" }));
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let text = "";
    let count = 0;
    const err = await streamAgent(
      { mode: "slides", outline: doc.outline, template: doc.templateSlug },
      ({ content }) => {
        text += content;
        const slides = parseSlideLines(text);
        // 완성된 슬라이드가 늘어날 때만 저장 → 썸네일/본문에 한 장씩 나타난다
        if (slides.length !== count) {
          count = slides.length;
          updateDoc(id, (d) => ({ ...d, slides }));
        }
      },
      ctrl.signal,
    );
    if (ctrl.signal.aborted) return;
    if (err) {
      setError(err);
      return;
    }
    const slides = parseSlideLines(text, true);
    if (!slides.length) {
      setError("슬라이드를 만들지 못했습니다. 다시 시도해 주세요.");
      return;
    }
    // 마지막 점검 단계를 잠깐 보여준 뒤 완료
    setChecking(true);
    updateDoc(id, (d) => ({ ...d, slides, status: "done" }));
    setTimeout(() => setChecking(false), 1200);
  }

  // 대기 중인 문서면 생성 시작. 생성 도중 새로고침한 경우(generating)도 처음부터 다시 만든다.
  useEffect(() => {
    if (doc && doc.status !== "done" && !started.current) {
      started.current = true;
      void generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 문서가 로드되면 1회만
  }, [doc?.id]);
  useEffect(() => () => abortRef.current?.abort(), []);

  if (!mounted) return <div className="h-screen bg-white" />;
  if (!doc) {
    return (
      <main className="grid h-screen place-items-center bg-[#fafbfd] text-center">
        <div>
          <p className="text-[14px] font-semibold text-[#1d2547]">문서를 찾을 수 없습니다.</p>
          <p className="mt-1 text-[12.5px] text-[#6b7290]">이 문서는 다른 브라우저에서 만들어졌거나 삭제되었을 수 있어요.</p>
          <Link href="/agents" className="mt-4 inline-block text-[12.5px] font-semibold text-[#2f4bd1] underline">
            에이전트로 새로 만들기
          </Link>
        </div>
      </main>
    );
  }

  const total = Math.max(doc.outline.cards.length, doc.slides.length);
  const generating = doc.status !== "done";
  const percent = total ? (doc.slides.length / total) * 100 : 0;
  const pending = generating ? doc.outline.cards.slice(doc.slides.length) : [];
  const edit = (i: number) => (patch: Partial<Slide>) =>
    updateDoc(id, (d) => ({ ...d, slides: d.slides.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const jump = (i: number) => {
    setActive(i);
    slideRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="flex h-screen flex-col bg-[#f4f6fa]">
      {/* 상단 바 */}
      <header className="flex h-[52px] shrink-0 items-center gap-2 px-4">
        <Link href="/" aria-label="홈" className="grid size-8 place-items-center rounded-lg border border-[#e3e6ee] bg-white text-[#3b4260]">
          <Icon name="home" size={15} />
        </Link>
        <Link href="/agents" className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e3e6ee] bg-white px-2.5 text-[12.5px] text-[#1d2547]">
          <Icon name="panelIn" size={14} />
          Agent
        </Link>
        <div className="flex h-8 w-[min(420px,40vw)] items-center gap-2 rounded-lg border border-[#e3e6ee] bg-white px-2">
          <span className="h-4 w-7 shrink-0 rounded-sm" style={{ background: theme.accent }} />
          <span className="truncate text-[13px] font-bold text-[#1d2547]">{doc.title}</span>
          <Icon name="chevronDown" size={14} className="ml-auto shrink-0 text-[#6b7290]" />
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] text-[#1d2547] hover:bg-black/5">
            <Icon name="palette" size={14} />
            스타일
          </button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] text-[#1d2547] hover:bg-black/5">
            <Icon name="lock" size={14} />
            공유
          </button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-[#2563eb] px-3 text-[12.5px] font-semibold text-white">
            <Icon name="upload" size={14} />
            게시
            <Icon name="chevronDown" size={13} />
          </button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-[#f1ecff] px-3 text-[12.5px] text-[#5b3fd6]">
            <Icon name="sparkles" size={13} />
            업그레이드하기
          </button>
          <button aria-label="더 보기" className="grid size-8 place-items-center text-[#3b4260]">
            <Icon name="dots" size={16} />
          </button>
          <span className="grid size-8 place-items-center rounded-full bg-[#55555f] text-[10px] font-semibold text-white">KW</span>
        </div>
      </header>

      {/* 편집 영역 */}
      <div className="mx-3 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#b9c8f7] bg-white">
        <div className="flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-[#eef0f5] px-2 text-[12.5px] text-[#1d2547]">
          <span className="grid size-8 place-items-center rounded-md bg-[#eef1fb] text-[#2f4bd1]">
            <Icon name="pencil" size={15} />
          </span>
          <span className="flex h-8 items-center gap-1.5 px-2">
            <Icon name="sparkles" size={14} />
            Agent
          </span>
          <span className="mx-1 h-5 w-px bg-[#e3e6ee]" />
          <Icon name="undo" size={15} className="mx-1.5 text-[#8a91a8]" />
          <Icon name="redo" size={15} className="mx-1.5 text-[#8a91a8]" />
          <span className="mx-1 h-5 w-px bg-[#e3e6ee]" />
          {tools.map((t) => (
            <button key={t.label} className="flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 hover:bg-black/5">
              <Icon name={t.icon} size={14} />
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1">
          {/* 썸네일 */}
          <aside className="m-2 flex w-[190px] shrink-0 flex-col rounded-lg bg-[#f6f7fb] p-2">
            <div className="mb-2 flex items-center gap-1 text-[#6b7290]">
              <span className="grid size-7 place-items-center rounded-md bg-white text-[#2f4bd1] shadow-sm">
                <Icon name="grid" size={13} />
              </span>
              <span className="grid size-7 place-items-center">
                <Icon name="list" size={13} />
              </span>
            </div>
            <button className="mb-2 flex h-8 items-center justify-center gap-1 rounded-full bg-white text-[12px] font-semibold text-[#1d2547] shadow-sm">
              <Icon name="plus" size={13} />
              추가
            </button>
            <ol className="flex flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
              {doc.slides.map((s, i) => (
                <li key={i} className="animate-[fadeUp_0.35s_ease-out_both]">
                  <button
                    onClick={() => jump(i)}
                    className={`relative block w-full overflow-hidden rounded-md ring-2 ${active === i ? "ring-[#4b6bfb]" : "ring-transparent hover:ring-[#c9d4fb]"}`}
                  >
                    <SlideView slide={s} theme={theme} image={s.imageQuery ? (images[s.imageQuery] ?? undefined) : undefined} sizes="180px" />
                    <span className="absolute bottom-1 left-1 grid size-4 place-items-center rounded bg-white/90 text-[9px] font-semibold text-[#1d2547]">{i + 1}</span>
                  </button>
                </li>
              ))}
              {pending.map((_, k) => (
                <li key={`p${k}`} className="aspect-video animate-pulse rounded-md bg-[#e9ecf4]" />
              ))}
            </ol>
          </aside>

          {/* 본문 */}
          <div className="relative min-w-0 flex-1">
            {(generating || checking) && !error && (
              <div className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2">
                <ProgressPill label={checking ? "슬라이드 점검 중..." : doc.slides.length ? "슬라이드 생성 중..." : "슬라이드 준비 중..."} percent={checking ? 100 : doc.slides.length ? percent : undefined} />
              </div>
            )}
            {error && (
              <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#f3c6c6] bg-[#fff5f5] px-4 py-1.5 text-[12.5px] text-[#b42318] shadow">
                {error}
                <button onClick={() => void generate()} className="font-semibold underline">
                  다시 시도
                </button>
              </div>
            )}
            <div className="h-full overflow-y-auto px-8 py-14">
              <ol className="mx-auto flex max-w-[900px] flex-col gap-8">
                {doc.slides.map((s, i) => (
                  <li
                    key={`${i}-${doc.status}`}
                    ref={(el) => {
                      slideRefs.current[i] = el;
                    }}
                    className="animate-[fadeUp_0.45s_ease-out_both] overflow-hidden rounded-xl shadow-[0_4px_20px_rgba(20,30,80,0.08)] ring-1 ring-black/5"
                  >
                    <SlideView
                      slide={s}
                      theme={theme}
                      image={s.imageQuery ? (images[s.imageQuery] ?? undefined) : undefined}
                      sizes="900px"
                      // 생성이 끝난 뒤에만 편집 가능 (스트리밍 갱신과 충돌 방지)
                      onChange={generating ? undefined : edit(i)}
                    />
                  </li>
                ))}
                {pending.map((c, k) => (
                  <li key={`p${k}`} className="relative aspect-video overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
                    <div className="absolute inset-0 animate-[shimmer_1.6s_linear_infinite] bg-[linear-gradient(90deg,#f6f7fb_0%,#eceff7_50%,#f6f7fb_100%)] bg-[length:200%_100%]" />
                    <p className="absolute left-[6%] top-[12%] text-[clamp(14px,2.2vw,22px)] font-bold text-[#c3c9d9]">{c.title}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
