export type Question = { question: string; options: string[] };
export type QuestionSet = { intro: string; questions: Question[] };
export type OutlineCard = { title: string; points: string[] };
export type Outline = { title: string; cards: OutlineCard[] };

type Delta = { reasoning?: string; content?: string };

// SSE 텍스트 조각을 줄 단위로 파싱. JSON이 청크 경계에서 잘릴 수 있어 마지막 미완성 줄은 rest로 돌려준다.
export function parseSSEChunk(buffer: string): { deltas: Delta[]; rest: string } {
  const lines = buffer.split("\n");
  const rest = lines.pop() ?? "";
  const deltas: Delta[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (!data || data === "[DONE]") continue;
    try {
      const d = JSON.parse(data).choices?.[0]?.delta;
      if (d) deltas.push({ reasoning: d.reasoning_content ?? undefined, content: d.content ?? undefined });
    } catch {
      // 형식이 깨진 줄은 무시
    }
  }
  return { deltas, rest };
}

// 모델이 ```json 코드펜스나 앞뒤 설명을 붙여도 첫 { ~ 마지막 } 사이만 파싱
export function parseQuestions(content: string): QuestionSet | null {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(content.slice(start, end + 1));
    const questions = Array.isArray(v.questions)
      ? v.questions
          .filter((q: unknown): q is Question => !!q && typeof (q as Question).question === "string" && Array.isArray((q as Question).options))
          .map((q: Question) => ({ question: q.question, options: q.options.filter((o) => typeof o === "string").slice(0, 5) }))
      : [];
    if (questions.length === 0) return null;
    return { intro: typeof v.intro === "string" ? v.intro : "", questions };
  } catch {
    return null;
  }
}

export function parseOutline(md: string): Outline {
  const out: Outline = { title: "", cards: [] };
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("# ")) out.title = line.slice(2).trim();
    else if (line.startsWith("## ")) out.cards.push({ title: line.slice(3).replace(/^\d+[.)]\s*/, "").trim(), points: [] });
    else if (/^[-*•]\s+/.test(line) && out.cards.length) out.cards[out.cards.length - 1].points.push(line.replace(/^[-*•]\s+/, ""));
  }
  return out;
}

export function formatAnswers(set: QuestionSet, answers: (string | undefined)[]) {
  const lines = set.questions.map((q, i) => `${i + 1}. ${q.question} → ${answers[i] ?? "알아서 정해 주세요"}`);
  return `답변:\n${lines.join("\n")}`;
}
