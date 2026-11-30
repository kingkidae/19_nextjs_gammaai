"use client";

import { useMemo } from "react";
import { useLocalValue, writeLocal } from "./local-store";
import type { Slide } from "./templates";

// 템플릿 수정본을 브라우저 localStorage에 저장한다 (브라우저별 저장, 다른 기기와 공유되지 않음).
const keyOf = (slug: string) => `gamma-template:${slug}`;

// 저장 데이터가 깨졌거나 템플릿 구조와 안 맞으면 무시하고 원본을 쓴다.
export function parseSlides(raw: string | null, defaults: Slide[]): Slide[] | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (
      Array.isArray(v) &&
      v.length === defaults.length &&
      v.every((s, i) => s && typeof s.title === "string" && s.layout === defaults[i].layout)
    ) {
      return v as Slide[];
    }
  } catch {}
  return null;
}

export function useSavedSlides(slug: string, defaults: Slide[]) {
  const key = keyOf(slug);
  const raw = useLocalValue(key);
  const saved = useMemo(() => parseSlides(raw, defaults), [raw, defaults]);

  return {
    slides: saved ?? defaults,
    isSaved: saved !== null,
    save: (slides: Slide[]) => writeLocal(key, JSON.stringify(slides)),
    reset: () => writeLocal(key, null),
  };
}
