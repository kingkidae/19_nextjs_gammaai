"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Slide } from "./templates";

// 템플릿 수정본을 브라우저 localStorage에 저장한다 (브라우저별 저장, 다른 기기와 공유되지 않음).
// localStorage가 막힌 환경(시크릿 모드 등)에서도 동작하도록 메모리 사본을 함께 둔다.
const memory = new Map<string, string | null>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const keyOf = (slug: string) => `gamma-template:${slug}`;

function read(key: string): string | null {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  memory.set(key, value);
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // 저장 불가 환경: 메모리 사본으로만 유지
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // 다른 탭에서 수정한 내용도 반영
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("gamma-template:")) {
      memory.delete(e.key);
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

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
  // 서버/hydration 시에는 null → 원본 렌더, 이후 저장본으로 전환되어 hydration 불일치가 없다.
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const saved = useMemo(() => parseSlides(raw, defaults), [raw, defaults]);

  return {
    slides: saved ?? defaults,
    isSaved: saved !== null,
    save: (slides: Slide[]) => write(key, JSON.stringify(slides)),
    reset: () => write(key, null),
  };
}
