"use client";

import { useSyncExternalStore } from "react";

// localStorage 래퍼: 여러 컴포넌트/탭에서 같은 키를 구독할 수 있다.
// localStorage가 막힌 환경(시크릿 모드 등)에서도 동작하도록 메모리 사본을 함께 둔다.
const memory = new Map<string, string | null>();
const listeners = new Set<() => void>();

export function readLocal(key: string): string | null {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeLocal(key: string, value: string | null) {
  memory.set(key, value);
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // 저장 불가 환경: 메모리 사본으로만 유지
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // 다른 탭에서 바뀐 값도 반영
  const onStorage = (e: StorageEvent) => {
    if (e.key) memory.delete(e.key);
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

// 서버/hydration 시에는 null을 돌려줘 hydration 불일치가 없다.
export function useLocalValue(key: string): string | null {
  return useSyncExternalStore(subscribe, () => readLocal(key), () => null);
}
