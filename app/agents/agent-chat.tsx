"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HeroArt } from "@/app/_components/hero-art";
import { Icon, type IconName } from "@/app/_components/icons";
import { assignImages, SlideView } from "@/app/_components/slide";
import { formatAnswers, parseOutline, parseQuestions, parseSSEChunk, type QuestionSet } from "@/app/_lib/agent-parse";
import type { Format, Template } from "@/app/_lib/templates";

type Mode = "questions" | "outline";
type Msg = {
  id: number;
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  mode?: Mode;
  error?: string;
  withTemplate?: boolean;
};

const formats: { label: string; icon: IconName; value?: Format }[] = [
  { label: "프레젠테이션", icon: "presentation", value: "presentation" },
  { label: "문서", icon: "doc", value: "document" },
  { label: "웹 페이지", icon: "webpage", value: "webpage" },
  { label: "캐러셀", icon: "carousel", value: "carousel" },
  { label: "이미지", icon: "imageSmall" },
  { label: "다듬기", icon: "wand" },
  { label: "가져오기", icon: "import" },
];

const pill =
  "flex items-center gap-1.5 rounded-full border border-[#e3e6ee] bg-white px-3.5 text-[13px] font-semibold text-[#1d2547] hover:bg-[#f4f6fa]";

function TemplateChip({ template, image, onRemove }: { template: Template; image?: string; onRemove?: () => void }) {
  return (
    <div className="group relative flex h-[50px] w-[215px] overflow-hidden rounded-lg border border-[#e3e6ee] bg-white">
      <div className="w-[88px] shrink-0 self-center">
        <SlideView slide={template.slides[0]} theme={template.theme} image={assignImages(template.slides, image ? [image] : [])[0]} sizes="90px" />
      </div>
      <div className="flex min-w-0 flex-col justify-center px-2.5">
        <span className="truncate text-[12px] font-medium text-[#1d2547]">{template.name}</span>
        <span className="flex items-center gap-1 text-[10.5px] text-[#8b5cf6]">
          <Icon name="stack" size={11} />
          템플릿
        </span>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="템플릿 제거"
          className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
        >
          <Icon name="close" size={11} />
        </button>
      )}
    </div>
  );
}

function Composer({
  value,
  onChange,
  onSubmit,
  disabled,
  hero,
  placeholder,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  hero?: boolean;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  const canSend = !disabled && value.trim().length > 0;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) onSubmit();
      }}
      className={`w-full rounded-[18px] border bg-white px-3 pb-3 pt-3 shadow-[0_2px_12px_rgba(40,60,140,0.06)] ${
        children ? "border-[#c9b8f5]" : "border-[#dfe5f2]"
      }`}
    >
      {children}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // 한글 조합 중 Enter는 무시, Shift+Enter는 줄바꿈
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (canSend) onSubmit();
          }
        }}
        rows={hero ? 2 : 2}
        placeholder={placeholder}
        className={`w-full resize-none bg-transparent px-1 text-[13.5px] leading-[21px] text-[#1d2547] outline-none placeholder:text-[#9aa0b4] ${
          children ? "mt-3" : ""
        }`}
      />
      <div className="mt-1.5 flex items-center">
        <button type="button" aria-label="첨부" className="grid size-[30px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
          <Icon name="plus" size={16} />
        </button>
        <div className="ml-auto flex items-center gap-3">
          {hero && (
            <>
              <Icon name="imageSmall" size={16} className="text-[#3b4260]" />
              <span className="flex items-center gap-1 text-[12px] font-medium text-[#7c5cf0]">
                <span className="text-[9px] tracking-[-2px]">⠴</span> 표준
              </span>
            </>
          )}
          <button type="button" aria-label="음성 입력" className="grid size-[30px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
            <Icon name="mic" size={15} />
          </button>
          <button
            type="submit"
            aria-label="보내기"
            disabled={!canSend}
            className="grid size-[30px] place-items-center rounded-full bg-[#1d2547] text-white disabled:bg-[#e6e8ee] disabled:text-[#a0a6b8]"
          >
            <Icon name="arrowUp" size={16} />
          </button>
        </div>
      </div>
    </form>
  );
}

function Preparing({ label, reasoning }: { label: string; reasoning?: string }) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <svg viewBox="0 0 28 14" className="h-3.5 w-7 text-[#3b5bdb]" aria-hidden>
          <path
            d="M1 7c2-6 4-6 6 0s4 6 6 0 4-6 6 0 4 6 6 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="animate-[wave_1.4s_linear_infinite] [stroke-dasharray:8_4]"
          />
        </svg>
        <span className="animate-[shimmer_2s_linear_infinite] bg-[linear-gradient(90deg,#3b5bdb_0%,#9fb4ff_50%,#3b5bdb_100%)] bg-[length:200%_100%] bg-clip-text text-[12.5px] font-semibold text-transparent">
          {label}
        </span>
      </div>
      {reasoning && (
        <details className="mt-2 text-[11.5px] text-[#8a91a8]">
          <summary className="cursor-pointer select-none">생각 과정 보기</summary>
          <p className="mt-1.5 max-h-40 overflow-y-auto whitespace-pre-wrap border-l-2 border-[#e3e6ee] pl-3 leading-[18px]">{reasoning}</p>
        </details>
      )}
    </div>
  );
}

function QuestionCard({ set, readOnly, onSubmit }: { set: QuestionSet; readOnly: boolean; onSubmit: (text: string) => void }) {
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const pick = (i: number, o: string) => setAnswers((a) => Object.assign([...a], { [i]: a[i] === o ? undefined : o }));

  return (
    <div className="flex flex-col gap-3">
      {set.intro && <p className="text-[13px] leading-[21px] text-[#1d2547]">{set.intro}</p>}
      {set.questions.map((q, i) => (
        <div key={i} className="rounded-xl border border-[#e3e6ee] bg-white p-3.5">
          <p className="text-[13px] font-semibold text-[#1d2547]">
            <span className="mr-1.5 text-[#7c5cf0]">{i + 1}.</span>
            {q.question}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {q.options.map((o) => {
              const on = answers[i] === o;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={readOnly}
                  onClick={() => pick(i, o)}
                  className={`rounded-full border px-3 py-1 text-[12px] transition ${
                    on ? "border-[#7c5cf0] bg-[#f1ecff] font-semibold text-[#5b3fd6]" : "border-[#e3e6ee] text-[#3b4260] hover:bg-[#f4f6fa]"
                  } disabled:cursor-default`}
                >
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!readOnly && (
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => onSubmit(formatAnswers(set, []))} className={`${pill} h-8 text-[12.5px]`}>
            건너뛰고 바로 만들기
          </button>
          <button
            type="button"
            disabled={answers.every((a) => !a)}
            onClick={() => onSubmit(formatAnswers(set, answers))}
            className="h-8 rounded-full bg-[linear-gradient(90deg,#0f1f6b_0%,#1d3fae_55%,#6aa0f0_100%)] px-4 text-[12.5px] font-semibold text-white hover:brightness-110 disabled:opacity-40"
          >
            답변 보내기
          </button>
        </div>
      )}
    </div>
  );
}

function OutlineView({ content }: { content: string }) {
  const outline = parseOutline(content);
  // 모델이 형식을 지키지 않으면 원문 그대로 표시
  if (outline.cards.length === 0) return <p className="whitespace-pre-wrap text-[13px] leading-[21px] text-[#1d2547]">{content.trim()}</p>;
  return (
    <div>
      {outline.title && <h2 className="mb-3 text-[16px] font-bold text-[#1d2547]">{outline.title}</h2>}
      <ol className="flex flex-col gap-2">
        {outline.cards.map((c, i) => (
          <li key={i} className="flex gap-3 rounded-xl border border-[#e3e6ee] bg-white p-3.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#eef1fb] text-[11px] font-bold text-[#3b5bdb]">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#1d2547]">{c.title}</p>
              {c.points.length > 0 && (
                <ul className="mt-1 list-disc pl-4 text-[12.5px] leading-[20px] text-[#4b5270]">
                  {c.points.map((p, j) => (
                    <li key={j}>{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function AgentChat({
  initialPrompt,
  template: initialTemplate,
  templateImage,
}: {
  initialPrompt?: string;
  template: Template | null;
  templateImage?: string;
}) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [format, setFormat] = useState<Format | null>(null);
  const [template, setTemplate] = useState(initialTemplate);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [messages]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const patchLast = (fn: (m: Msg) => Msg) => setMessages((ms) => ms.map((m, i) => (i === ms.length - 1 ? fn(m) : m)));

  async function send(text: string, history: Msg[] = messages) {
    const user: Msg = { id: Date.now(), role: "user", content: text, withTemplate: history.length === 0 && !!template };
    const assistant: Msg = { id: Date.now() + 1, role: "assistant", content: "" };
    const next = [...history, user];
    setMessages([...next, assistant]);
    setInput("");
    setStreaming(true);

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // 오류가 난 이전 응답은 대화 기록에서 제외
          messages: next.filter((m) => !m.error && m.content).map(({ role, content }) => ({ role, content })),
          format,
          template: template?.slug,
        }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const { error } = await res.json().catch(() => ({ error: `요청 실패 (${res.status})` }));
        patchLast((m) => ({ ...m, error }));
        return;
      }
      const mode = (res.headers.get("X-Agent-Mode") as Mode) ?? "outline";
      patchLast((m) => ({ ...m, mode }));

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const { deltas, rest } = parseSSEChunk(buffer + value);
        buffer = rest;
        if (deltas.length) {
          const r = deltas.map((d) => d.reasoning ?? "").join("");
          const c = deltas.map((d) => d.content ?? "").join("");
          patchLast((m) => ({ ...m, reasoning: (m.reasoning ?? "") + r, content: m.content + c }));
        }
      }
      // 질문 단계인데 JSON을 못 만들었으면 개요처럼 원문을 보여준다
      patchLast((m) => (m.mode === "questions" && !parseQuestions(m.content) ? { ...m, mode: "outline" } : m));
    } catch (e) {
      if ((e as Error).name !== "AbortError") patchLast((m) => ({ ...m, error: "응답을 받는 중 연결이 끊겼습니다." }));
    } finally {
      setStreaming(false);
    }
  }

  // 홈에서 ?q= 로 넘어오면 자동으로 시작 (StrictMode 이중 실행 방지)
  useEffect(() => {
    if (initialPrompt && !started.current) {
      started.current = true;
      void send(initialPrompt, []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 최초 1회만 실행
  }, []);

  const templateChip = template && (
    <TemplateChip template={template} image={templateImage} onRemove={messages.length === 0 ? () => setTemplate(null) : undefined} />
  );

  // 1) 프롬프트 입력 화면
  if (messages.length === 0) {
    return (
      <main className="relative flex h-screen flex-col items-center overflow-y-auto bg-[#fafbfd] px-4">
        <Link href="/" aria-label="홈" className="absolute left-3 top-3 grid size-7 place-items-center rounded-md border border-[#e3e6ee] bg-white text-[#3b4260]">
          <Icon name="home" size={14} />
        </Link>
        <div className="flex w-full max-w-[588px] flex-col items-center pt-[22vh]">
          <HeroArt />
          <h1 className="mt-6 text-[33px] font-bold tracking-tight text-[#1d2547]">여러분의 이야기를 들려주세요</h1>
          <div className="mt-6 w-full">
            <Composer
              hero
              value={input}
              onChange={setInput}
              onSubmit={() => send(input.trim())}
              placeholder="이 보고서에서 가장 놀라운 5가지 발견을 뽑아 6장의 카드로 구성된 LinkedIn 캐러셀로 만들어 주세요. 첫 번째 카드에는 훅을, 마지막 카드에는 CTA를 넣어 주세요."
            >
              {templateChip}
            </Composer>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {formats.map((f) => (
            <button
              key={f.label}
              type="button"
              disabled={!f.value}
              onClick={() => f.value && setFormat(format === f.value ? null : f.value)}
              className={`${pill} h-8 disabled:cursor-default ${format && format === f.value ? "border-[#7c5cf0] bg-[#f1ecff] text-[#5b3fd6] hover:bg-[#f1ecff]" : ""}`}
            >
              <Icon name={f.icon} size={15} />
              {f.label}
            </button>
          ))}
        </div>
      </main>
    );
  }

  // 2) 준비 중 / 3) 질문 제시 / 개요
  return (
    <main className="flex h-screen flex-col bg-[#fafbfd]">
      <header className="flex h-11 shrink-0 items-center gap-2.5 px-3">
        <Link href="/" aria-label="홈" className="grid size-7 place-items-center rounded-md border border-[#e3e6ee] bg-white text-[#3b4260]">
          <Icon name="home" size={14} />
        </Link>
        <span className="text-[12.5px] font-semibold text-[#1d2547]">제목 없는 채팅</span>
        <span className="ml-auto grid size-7 place-items-center rounded-full bg-[#55555f] text-[10px] font-semibold text-white">KW</span>
      </header>

      <div className="flex-1 overflow-y-auto px-4">
        <div className="mx-auto flex max-w-[520px] flex-col gap-5 py-6">
          {messages.map((m, i) => {
            const isLast = i === messages.length - 1;
            if (m.role === "user") {
              return (
                <div key={m.id} className="flex flex-col items-end gap-2">
                  {m.withTemplate && template && <TemplateChip template={template} image={templateImage} />}
                  <p className="max-w-[420px] whitespace-pre-wrap rounded-xl border border-[#d9e3f5] bg-[#eef3fb] px-3.5 py-2.5 text-[12.5px] leading-[20px] text-[#1d2547]">
                    {m.content}
                  </p>
                </div>
              );
            }
            if (m.error) {
              return (
                <div key={m.id} className="flex items-center gap-3 rounded-xl border border-[#f3c6c6] bg-[#fff5f5] px-3.5 py-2.5 text-[12.5px] text-[#b42318]">
                  {m.error}
                  {isLast && (
                    <button
                      type="button"
                      onClick={() => send(messages[i - 1].content, messages.slice(0, i - 1))}
                      className="ml-auto font-semibold underline"
                    >
                      다시 시도
                    </button>
                  )}
                </div>
              );
            }
            const questions = m.mode === "questions" ? parseQuestions(m.content) : null;
            const busy = isLast && streaming;
            return (
              <div key={m.id}>
                {questions && !busy ? (
                  <QuestionCard set={questions} readOnly={!isLast || streaming} onSubmit={(t) => send(t)} />
                ) : m.mode === "outline" && m.content.trim() ? (
                  <OutlineView content={m.content} />
                ) : busy ? (
                  <Preparing label={m.mode === "questions" && m.content ? "질문을 정리하는 중" : "준비하는 중"} reasoning={m.reasoning} />
                ) : (
                  <p className="text-[12.5px] text-[#8a91a8]">응답이 비어 있습니다.</p>
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>

      <div className="shrink-0 px-4 pb-4">
        <div className="mx-auto max-w-[520px]">
          <Composer value={input} onChange={setInput} onSubmit={() => send(input.trim())} disabled={streaming} />
        </div>
      </div>
    </main>
  );
}
