// 실행: node --test app/_lib/agent-parse.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAnswers, parseOutline, parseQuestions, parseSlideLines, parseSSEChunk, toSlide } from "./agent-parse.ts";

test("슬라이드 JSONL: 진행 중엔 마지막 줄 제외, 펜스/배열/쉼표 허용", () => {
  const text = [
    "```json",
    "[",
    '{"layout":"cover","title":"표지","subtitle":"부제","imageQuery":"perfume"},',
    '{"layout":"stats","title":"숫자","stats":[{"value":"82%","label":"만족"}]},',
    '{"layout":"bullets","title":"미완',
  ].join("\n");
  const partial = parseSlideLines(text);
  assert.equal(partial.length, 2);
  assert.deepEqual(partial[0], { layout: "cover", title: "표지", subtitle: "부제", image: true, imageQuery: "perfume" });
  assert.deepEqual(partial[1].stats, [{ value: "82%", label: "만족" }]);
  assert.equal(parseSlideLines(text + '"}', true).length, 3);
});

test("toSlide: 잘못된 레이아웃은 bullets, 데이터 없는 stats는 bullets, 제목 없으면 null", () => {
  assert.equal(toSlide({ layout: "weird", title: "A", bullets: ["x", 3] })?.layout, "bullets");
  assert.deepEqual(toSlide({ layout: "weird", title: "A", bullets: ["x", 3] })?.bullets, ["x"]);
  assert.equal(toSlide({ layout: "stats", title: "B", stats: [] })?.layout, "bullets");
  assert.equal(toSlide({ layout: "closing", title: "C", imageQuery: "x" })?.image, undefined);
  assert.equal(toSlide({ layout: "cover" }), null);
});

test("SSE: 청크 경계에서 잘린 줄은 rest로 남기고 다음 청크와 합친다", () => {
  const line = (d: object) => `data: ${JSON.stringify({ choices: [{ delta: d }] })}\n`;
  const full = line({ reasoning_content: "생각" }) + line({ content: "안녕" }) + "data: [DONE]\n";
  const cut = 30;
  const a = parseSSEChunk(full.slice(0, cut));
  const b = parseSSEChunk(a.rest + full.slice(cut));
  const all = [...a.deltas, ...b.deltas];
  assert.deepEqual(all, [
    { reasoning: "생각", content: undefined },
    { reasoning: undefined, content: "안녕" },
  ]);
  assert.equal(b.rest, "");
});

test("질문 JSON: 코드펜스가 있어도 파싱, 잘못된 항목은 제외", () => {
  const raw = '```json\n{"intro":"좋아요","questions":[{"question":"대상은?","options":["임원","학생"]},{"bad":1}]}\n```';
  assert.deepEqual(parseQuestions(raw), { intro: "좋아요", questions: [{ question: "대상은?", options: ["임원", "학생"] }] });
  assert.equal(parseQuestions("질문 없음"), null);
  assert.equal(parseQuestions('{"questions":[]}'), null);
});

test("개요 마크다운 → 카드", () => {
  const o = parseOutline("# 패션 100년\n## 1. 1920년대\n- 플래퍼\n- 짧은 치마\n## 2) 1950년대\n* 뉴룩");
  assert.deepEqual(o, {
    title: "패션 100년",
    cards: [
      { title: "1920년대", points: ["플래퍼", "짧은 치마"] },
      { title: "1950년대", points: ["뉴룩"] },
    ],
  });
});

test("답변 포맷: 미응답은 '알아서 정해 주세요'", () => {
  const set = { intro: "", questions: [{ question: "A?", options: [] }, { question: "B?", options: [] }] };
  assert.equal(formatAnswers(set, ["x", undefined]), "답변:\n1. A? → x\n2. B? → 알아서 정해 주세요");
});
