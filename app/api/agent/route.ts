import { FORMATS, getTemplate, type Format } from "@/app/_lib/templates";

const EXAONE_URL = "https://api.exaone.ai/v1/chat/completions";
const MODEL = "k-exaone_v2.5";

type Mode = "questions" | "outline" | "slides";
type ChatMessage = { role: "user" | "assistant"; content: string };
type OutlineInput = { title: string; cards: { title: string; points: string[] }[] };

const QUESTIONS_PROMPT = `너는 Gamma의 AI 에이전트다. 사용자가 프레젠테이션·문서·제안서 등을 만들어 달라고 하면 바로 만들지 말고,
결과물의 방향을 정하기 위해 사용자에게 질문 3~4개를 한다. 질문은 대상 청중, 목적/톤, 꼭 넣을 정보, 분량처럼 결과를 크게 바꾸는 것을 고른다.
각 질문에는 사용자가 클릭해서 고를 수 있는 짧은 선택지 3~4개를 준다.
반드시 아래 형식의 JSON만 출력하고 다른 말은 쓰지 않는다:
{"intro":"요청을 이해했다는 한두 문장","questions":[{"question":"질문","options":["선택지1","선택지2","선택지3"]}]}`;

const OUTLINE_PROMPT = `너는 Gamma의 AI 에이전트다. 지금까지의 대화와 사용자의 답변을 바탕으로 결과물의 개요를 작성한다.
마크다운만 출력한다. 형식:
# 전체 제목
## 1. 카드 제목
- 핵심 내용 (2~4개)
## 2. 카드 제목
...
카드는 사용자가 원한 분량에 맞추고(지정이 없으면 8~10장), 한국어로 구체적인 내용을 쓴다.
모르는 사실(브랜드명, 수치 등)은 지어내지 말고 [브랜드명], [수치] 처럼 대괄호로 비워 둔다.`;

const SLIDES_PROMPT = `너는 Gamma의 슬라이드 디자이너다. 주어진 개요의 카드 하나를 슬라이드 하나로 바꾼다. 카드 순서와 개수를 그대로 지킨다.
출력은 JSON Lines: 한 줄에 슬라이드 JSON 객체 하나씩, 그 외 텍스트·코드펜스·배열 괄호는 쓰지 않는다.
객체 형식: {"layout":"cover|bullets|stats|quote|closing","title":"...","subtitle":"...","bullets":["..."],"stats":[{"value":"82%","label":"..."}],"imageQuery":"english keywords"}
규칙:
- 첫 슬라이드는 cover(title, subtitle), 마지막은 closing(title, subtitle).
- 수치·지표가 중심인 카드는 stats(정확히 3개). 핵심 메시지 한 문장이 중심이면 quote(title에 인용문, subtitle에 출처).
- 나머지는 bullets(3~4개, 각 40자 이내).
- cover, bullets, quote에는 어울리는 사진을 찾기 위한 영어 키워드 2~3단어를 imageQuery로 넣는다.
- 제목은 30자 이내, 한국어로 쓴다.`;

function systemPrompt(mode: Mode, format: Format | null, templateSlug: string | null) {
  const parts = [mode === "questions" ? QUESTIONS_PROMPT : mode === "outline" ? OUTLINE_PROMPT : SLIDES_PROMPT];
  const formatLabel = FORMATS.find((f) => f.value === format)?.label;
  if (formatLabel) parts.push(`결과물 형식: ${formatLabel}`);
  // 템플릿 정보는 클라이언트가 보낸 값이 아니라 서버의 템플릿 데이터에서 가져온다.
  const t = templateSlug ? getTemplate(templateSlug) : undefined;
  if (t) parts.push(`사용자가 선택한 템플릿: ${t.name} (분위기 참고). 템플릿 카드 예시: ${t.slides.map((s) => s.title).join(" / ")}`);
  return parts.join("\n\n");
}

const isStr = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;

function parseOutline(v: unknown): OutlineInput | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (!isStr(o.title, 200) || !Array.isArray(o.cards) || o.cards.length === 0 || o.cards.length > 20) return null;
  const cards = [];
  for (const c of o.cards) {
    if (!c || !isStr(c.title, 200) || !Array.isArray(c.points) || c.points.length > 8 || !c.points.every((p: unknown) => isStr(p, 300))) return null;
    cards.push({ title: c.title, points: c.points as string[] });
  }
  return { title: o.title, cards };
}

// 신뢰 경계: 클라이언트 입력을 검증하고 크기를 제한한다.
function parseBody(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const mode = b.mode as Mode;
  if (mode !== "questions" && mode !== "outline" && mode !== "slides") return null;
  const format = FORMATS.some((f) => f.value === b.format && f.value !== "all") ? (b.format as Format) : null;
  const template = typeof b.template === "string" ? b.template : null;

  if (mode === "slides") {
    const outline = parseOutline(b.outline);
    if (!outline) return null;
    const md = [`# ${outline.title}`, ...outline.cards.map((c, i) => `## ${i + 1}. ${c.title}\n${c.points.map((p) => `- ${p}`).join("\n")}`)].join("\n");
    return { mode, format, template, messages: [{ role: "user", content: `개요:\n${md}` }] as ChatMessage[], cards: outline.cards.length };
  }

  if (!Array.isArray(b.messages) || b.messages.length === 0 || b.messages.length > 20) return null;
  const messages: ChatMessage[] = [];
  for (const m of b.messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || !isStr(m.content, 8000)) return null;
    messages.push({ role: m.role, content: m.content });
  }
  if (messages[messages.length - 1].role !== "user") return null;
  return { mode, format, template, messages, cards: 0 };
}

const SETTINGS: Record<Mode, { max_tokens: number; reasoning_effort: "low" | "high" }> = {
  questions: { max_tokens: 4096, reasoning_effort: "low" },
  outline: { max_tokens: 8192, reasoning_effort: "high" },
  // 슬라이드 변환은 정해진 형식 작업이라 빠르게
  slides: { max_tokens: 16384, reasoning_effort: "low" },
};

export async function POST(req: Request) {
  const input = parseBody(await req.json().catch(() => null));
  if (!input) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });

  const key = process.env.EXAONE_API_KEY;
  if (!key) return Response.json({ error: "서버에 EXAONE_API_KEY가 설정되지 않았습니다." }, { status: 500 });

  const upstream = await fetch(EXAONE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: systemPrompt(input.mode, input.format, input.template) }, ...input.messages],
      stream: true,
      // max_tokens는 생각(reasoning) 토큰을 포함한다
      ...SETTINGS[input.mode],
      temperature: 1.0,
      top_p: 0.95,
    }),
    signal: req.signal,
  }).catch(() => null);

  if (!upstream) return Response.json({ error: "EXAONE 서버에 연결할 수 없습니다." }, { status: 502 });
  if (!upstream.ok || !upstream.body) {
    const status = upstream.status;
    const error =
      status === 429
        ? "요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요."
        : status === 401 || status === 403
          ? "EXAONE API 키가 유효하지 않습니다."
          : `EXAONE API 오류 (${status})`;
    return Response.json({ error }, { status: status === 429 ? 429 : 502 });
  }

  // EXAONE의 SSE 스트림을 그대로 전달 (클라이언트에서 reasoning_content / content 파싱)
  return new Response(upstream.body, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
}
