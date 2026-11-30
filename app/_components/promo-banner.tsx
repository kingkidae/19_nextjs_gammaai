"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function PromoBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="relative flex h-10 shrink-0 items-center gap-3 overflow-hidden bg-[linear-gradient(90deg,#1b2a7a_0%,#23379b_55%,#2f4fc4_100%)] px-3 text-white">
      <span className="rounded-full border border-white/70 px-2 py-[1px] text-[12px] font-bold">블랙 프라이데이</span>
      <span className="text-[13px] font-bold">연간 요금제 30% 할인</span>
      <span className="truncate text-[10.5px] font-medium text-white/90">
        12월 4일까지 Plus, Pro 또는 Ultra 로 업그레이드하고 연중 내내 할인받으세요
      </span>

      {/* 오른쪽 구름 장식 */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[360px]">
        <div className="absolute -bottom-6 right-40 h-14 w-28 rounded-full bg-[#ffe9f0] blur-[2px]" />
        <div className="absolute -bottom-3 right-24 h-12 w-24 rounded-full bg-[#fff4f6] blur-[1px]" />
        <div className="absolute -bottom-8 right-6 h-16 w-36 rounded-full bg-[#ffdce8] blur-[2px]" />
        <div className="absolute -top-2 right-28 h-10 w-20 rounded-full bg-white/90 blur-[1px]" />
      </div>

      <button className="relative ml-auto rounded-full bg-white px-2.5 py-[3px] text-[11px] font-bold text-[#1b2a7a] shadow">
        30% 할인받기
      </button>
      <button
        onClick={() => setOpen(false)}
        aria-label="배너 닫기"
        className="relative grid size-6 place-items-center rounded-full bg-[#1b2440] text-white"
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
