"use client";

import { parseSSEChunk } from "./agent-parse";

// /api/agent 호출 후 SSE를 읽어 reasoning/content 조각을 콜백으로 넘긴다.
// 실패 시 사용자에게 보여줄 오류 메시지를 반환, 성공 시 null. 중단(abort)은 null.
export async function streamAgent(
  body: object,
  onDelta: (d: { reasoning: string; content: string }) => void,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok || !res.body) {
      const { error } = await res.json().catch(() => ({ error: `요청 실패 (${res.status})` }));
      return error ?? `요청 실패 (${res.status})`;
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return null;
      const { deltas, rest } = parseSSEChunk(buffer + value);
      buffer = rest;
      if (deltas.length) {
        onDelta({
          reasoning: deltas.map((d) => d.reasoning ?? "").join(""),
          content: deltas.map((d) => d.content ?? "").join(""),
        });
      }
    }
  } catch (e) {
    return (e as Error).name === "AbortError" ? null : "응답을 받는 중 연결이 끊겼습니다.";
  }
}
