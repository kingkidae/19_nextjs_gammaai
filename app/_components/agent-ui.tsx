"use client";

import { useState } from "react";
import { Icon, type IconName } from "./icons";
import { assignImages, SlideView } from "./slide";
import { formatAnswers, type Outline, type QuestionSet } from "../_lib/agent-parse";
import type { Template } from "../_lib/templates";

export const pill =
  "flex items-center gap-1.5 rounded-full border border-[#e3e6ee] bg-white px-3.5 text-[13px] font-semibold text-[#1d2547] hover:bg-[#f4f6fa]";
export const gradientBtn =
  "rounded-full bg-[linear-gradient(90deg,#0f1f6b_0%,#1d3fae_55%,#6aa0f0_100%)] font-semibold text-white hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100";

export function TemplateChip({
  template,
  image,
  onRemove,
  small,
}: {
  template: Template;
  image?: string;
  onRemove?: () => void;
  small?: boolean;
}) {
  return (
    <div className={`group relative flex overflow-hidden rounded-lg border border-[#e3e6ee] bg-white ${small ? "h-[42px] w-[180px]" : "h-[50px] w-[215px]"}`}>
      <div className={`${small ? "w-[72px]" : "w-[88px]"} shrink-0 self-center`}>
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

export function Composer({
  value,
  onChange,
  onSubmit,
  disabled,
  hero,
  compact,
  placeholder,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  hero?: boolean;
  compact?: boolean;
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
        rows={compact ? 1 : 2}
        placeholder={placeholder}
        className={`w-full resize-none bg-transparent px-1 text-[13.5px] leading-[21px] text-[#1d2547] outline-none placeholder:text-[#9aa0b4] ${
          children ? "mt-3" : ""
        } ${compact ? "text-[12.5px]" : ""}`}
      />
      <div className="mt-1.5 flex items-center">
        <button type="button" aria-label="첨부" className="grid size-[28px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
          <Icon name="plus" size={15} />
        </button>
        <div className="ml-auto flex items-center gap-2.5">
          {hero && (
            <>
              <Icon name="imageSmall" size={16} className="text-[#3b4260]" />
              <span className="flex items-center gap-1 text-[12px] font-medium text-[#7c5cf0]">
                <span className="text-[9px] tracking-[-2px]">⠴</span> 표준
              </span>
            </>
          )}
          <button type="button" aria-label="음성 입력" className="grid size-[28px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
            <Icon name="mic" size={14} />
          </button>
          <button
            type="submit"
            aria-label="보내기"
            disabled={!canSend}
            className="grid size-[28px] place-items-center rounded-full bg-[#1d2547] text-white disabled:bg-[#e6e8ee] disabled:text-[#a0a6b8]"
          >
            <Icon name="arrowUp" size={15} />
          </button>
        </div>
      </div>
    </form>
  );
}

// 물결 아이콘 + 반짝이는 텍스트: "진행 중" 표시
export function Preparing({ label, reasoning }: { label: string; reasoning?: string }) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <svg viewBox="0 0 28 14" className="h-3.5 w-7 shrink-0 text-[#3b5bdb]" aria-hidden>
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

// 완료된 단계 표시 (예: "설정 양식 열림")
export function StepLine({ icon = "check", children, active }: { icon?: IconName; children: React.ReactNode; active?: boolean }) {
  return (
    <p className={`flex items-center gap-1.5 text-[11px] ${active ? "text-[#3b5bdb]" : "text-[#6b7290]"}`}>
      <Icon name={icon} size={12} />
      {children}
    </p>
  );
}

// 진행률 링 + 라벨이 있는 떠 있는 상태 표시
export function ProgressPill({ label, percent }: { label: string; percent?: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-2 rounded-full border-2 border-[#b9c8f7] bg-white px-3.5 py-1.5 shadow-[0_4px_16px_rgba(40,70,180,0.15)]">
      <svg viewBox="0 0 18 18" className={`size-[18px] -rotate-90 ${percent === undefined ? "animate-spin" : ""}`} aria-hidden>
        <circle cx="9" cy="9" r={r} fill="none" stroke="#dfe6fb" strokeWidth="2.5" />
        <circle
          cx="9"
          cy="9"
          r={r}
          fill="none"
          stroke="#2f4bd1"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (percent ?? 30) / 100)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="animate-[shimmer_2s_linear_infinite] bg-[linear-gradient(90deg,#2f4bd1_0%,#9fb4ff_50%,#2f4bd1_100%)] bg-[length:200%_100%] bg-clip-text text-[12.5px] font-semibold text-transparent">
        {label}
      </span>
      {percent !== undefined && <span className="text-[12.5px] font-semibold text-[#1d2547]">{Math.round(percent)}%</span>}
    </div>
  );
}

export function QuestionForm({ set, onSubmit }: { set: QuestionSet; onSubmit: (text: string, answers: { q: string; a: string }[]) => void }) {
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const [custom, setCustom] = useState<string[]>([]);
  const value = (i: number) => custom[i]?.trim() || answers[i];
  const pick = (i: number, o: string) => {
    setAnswers((a) => Object.assign([...a], { [i]: a[i] === o ? undefined : o }));
    setCustom((c) => Object.assign([...c], { [i]: "" }));
  };
  const submit = (skip: boolean) => {
    const vals = set.questions.map((_, i) => (skip ? undefined : value(i)));
    onSubmit(
      formatAnswers(set, vals),
      set.questions.map((q, i) => ({ q: q.question, a: vals[i] ?? "Gamma에서 선택" })),
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {set.questions.map((q, i) => (
        <div key={i} className="animate-[fadeUp_0.4s_ease-out_both] rounded-xl border border-[#e3e6ee] bg-white p-4" style={{ animationDelay: `${i * 80}ms` }}>
          <p className="text-[13.5px] font-semibold text-[#1d2547]">
            <span className="mr-1.5 text-[#7c5cf0]">{i + 1}.</span>
            {q.question}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {q.options.map((o) => {
              const on = answers[i] === o && !custom[i]?.trim();
              return (
                <button
                  key={o}
                  type="button"
                  onClick={() => pick(i, o)}
                  className={`rounded-full border px-3 py-1 text-[12px] transition ${
                    on ? "border-[#7c5cf0] bg-[#f1ecff] font-semibold text-[#5b3fd6]" : "border-[#e3e6ee] text-[#3b4260] hover:bg-[#f4f6fa]"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          <input
            value={custom[i] ?? ""}
            onChange={(e) => setCustom((c) => Object.assign([...c], { [i]: e.target.value }))}
            placeholder="직접 입력"
            className="mt-2.5 h-8 w-full rounded-md border border-[#e3e6ee] px-2.5 text-[12px] text-[#1d2547] outline-none placeholder:text-[#a0a6b8] focus:border-[#7c5cf0]"
          />
        </div>
      ))}
      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={() => submit(true)} className={`${pill} h-8 text-[12.5px]`}>
          건너뛰고 Gamma에 맡기기
        </button>
        <button
          type="button"
          disabled={set.questions.every((_, i) => !value(i))}
          onClick={() => submit(false)}
          className={`${gradientBtn} h-8 px-4 text-[12.5px]`}
        >
          답변 보내기
        </button>
      </div>
    </div>
  );
}

// "계획 검토" 화면의 개요 카드 목록. 생성 중에는 뒤에 스켈레톤 카드를 보여준다.
export function OutlineCards({ outline, streaming }: { outline: Outline; streaming: boolean }) {
  return (
    <ol className="flex flex-col gap-2">
      {outline.cards.map((c, i) => (
        <li key={i} className="flex animate-[fadeUp_0.35s_ease-out_both] overflow-hidden rounded-lg border border-[#e6e9f0] bg-white">
          <span className="grid w-8 shrink-0 place-items-center bg-[#f3f5fb] text-[11px] font-semibold text-[#5b6bd6]">{i + 1}</span>
          <div className="min-w-0 px-3.5 py-3">
            <p className="text-[13px] font-semibold text-[#1d2547]">{c.title}</p>
            {c.points.length > 0 && (
              <ul className="mt-1 list-disc pl-4 text-[11.5px] leading-[19px] text-[#4b5270]">
                {c.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
      {streaming &&
        [0, 1, 2].map((k) => (
          <li key={`s${k}`} className="flex h-[68px] overflow-hidden rounded-lg border border-[#eef0f5] bg-white" style={{ opacity: 1 - k * 0.3 }}>
            <span className="w-8 shrink-0 bg-[#f6f7fb]" />
            <div className="flex flex-1 flex-col justify-center gap-2 px-3.5">
              <span className="h-2.5 w-1/2 animate-pulse rounded bg-[#e8ebf3]" />
              <span className="h-2 w-3/4 animate-pulse rounded bg-[#eff1f6]" />
            </div>
          </li>
        ))}
    </ol>
  );
}
