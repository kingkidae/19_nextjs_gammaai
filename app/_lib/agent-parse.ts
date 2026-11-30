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

const LAYOUTS = ["cover", "bullets", "stats", "quote", "closing"] as const;
type Layout = (typeof LAYOUTS)[number];
export type GeneratedSlide = {
  layout: Layout;
  title: string;
  subtitle?: string;
  bullets?: string[];
  stats?: { value: string; label: string }[];
  image?: boolean;
  imageQuery?: string;
};

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);

// 모델 출력 한 개를 슬라이드로 정규화. 형식이 틀린 필드는 버리고, 제목이 없으면 null.
export function toSlide(v: unknown): GeneratedSlide | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const title = str(o.title, 120);
  if (!title) return null;
  const layout: Layout = LAYOUTS.includes(o.layout as Layout) ? (o.layout as Layout) : "bullets";
  const bullets = Array.isArray(o.bullets) ? o.bullets.map((b) => str(b, 160)).filter((b): b is string => !!b).slice(0, 5) : undefined;
  const stats = Array.isArray(o.stats)
    ? o.stats
        .map((s) => (s && typeof s === "object" ? { value: str((s as Record<string, unknown>).value, 20), label: str((s as Record<string, unknown>).label, 60) } : null))
        .filter((s): s is { value: string; label: string } => !!s?.value && !!s.label)
        .slice(0, 3)
    : undefined;
  const imageQuery = layout === "stats" || layout === "closing" ? undefined : str(o.imageQuery, 60);

  // 레이아웃에 필요한 데이터가 없으면 bullets로 대체
  if (layout === "stats" && !stats?.length) return { layout: "bullets", title, bullets: bullets ?? [] };
  return {
    layout,
    title,
    subtitle: str(o.subtitle, 200),
    ...(layout === "bullets" ? { bullets: bullets ?? [] } : {}),
    ...(layout === "stats" ? { stats } : {}),
    ...(imageQuery ? { image: true, imageQuery } : {}),
  };
}

// JSON Lines 스트림에서 완성된 줄만 슬라이드로 변환. 코드펜스/배열 괄호/끝 쉼표도 허용.
export function parseSlideLines(text: string, final = false): GeneratedSlide[] {
  const lines = text.split("\n");
  if (!final) lines.pop(); // 아직 받는 중인 마지막 줄 제외
  const slides: GeneratedSlide[] = [];
  for (const raw of lines) {
    const line = raw.trim().replace(/^\[/, "").replace(/[\],]+$/, "").trim();
    if (!line.startsWith("{")) continue;
    try {
      const s = toSlide(JSON.parse(line));
      if (s) slides.push(s);
    } catch {
      // 불완전한 줄은 무시
    }
  }
  return slides;
}

export function formatAnswers(set: QuestionSet, answers: (string | undefined)[]) {
  const lines = set.questions.map((q, i) => `${i + 1}. ${q.question} → ${answers[i] ?? "알아서 정해 주세요"}`);
  return `답변:\n${lines.join("\n")}`;
}
