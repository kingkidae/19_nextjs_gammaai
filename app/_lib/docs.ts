"use client";

import { useMemo } from "react";
import type { Outline } from "./agent-parse";
import { readLocal, useLocalValue, writeLocal } from "./local-store";
import type { Slide } from "./templates";

// 에이전트가 만든 문서. 이 브라우저의 localStorage에 저장된다.
export type Doc = {
  id: string;
  title: string;
  templateSlug: string;
  outline: Outline;
  slides: Slide[];
  // pending: 생성 대기, generating: 생성 중(새로고침 시 다시 생성), done: 완료
  status: "pending" | "generating" | "done";
};

const keyOf = (id: string) => `gamma-doc:${id}`;

function parseDoc(raw: string | null): Doc | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    return d && typeof d.id === "string" && Array.isArray(d.slides) && d.outline ? (d as Doc) : null;
  } catch {
    return null;
  }
}

export function saveDoc(doc: Doc) {
  writeLocal(keyOf(doc.id), JSON.stringify(doc));
}

// 생성 스트림처럼 연속으로 갱신할 때 항상 최신 저장본 기준으로 수정
export function updateDoc(id: string, fn: (d: Doc) => Doc) {
  const d = parseDoc(readLocal(keyOf(id)));
  if (d) saveDoc(fn(d));
}

export function useDoc(id: string) {
  const raw = useLocalValue(keyOf(id));
  return useMemo(() => parseDoc(raw), [raw]);
}
