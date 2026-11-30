import { FORMATS, getTemplate, type Format } from "@/app/_lib/templates";

const EXAONE_URL = "https://api.exaone.ai/v1/chat/completions";
const MODEL = "k-exaone_v2.5";

type ChatMessage = { role: "user" | "assistant"; content: string };

const QUESTIONS_PROMPT = `너는 Gamma의 AI 에이전트다. 사용자가 프레젠테이션·문서·제안서 등을 만들어 달라고 하면 바로 만들지 말고,
결과물의 방향을 정하기 위해 사용자에게 질문 3개를 한다. 질문은 대상 청중, 목적/톤, 분량·구성처럼 결과를 크게 바꾸는 것을 고른다.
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
카드는 사용자가 원한 분량에 맞추고(지정이 없으면 6~8장), 한국어로 구체적인 내용을 쓴다.`;

function systemPrompt(mode: "questions" | "outline", format: Format | null, templateSlug: string | null) {
  const parts = [mode === "questions" ? QUESTIONS_PROMPT : OUTLINE_PROMPT];
  const formatLabel = FORMATS.find((f) => f.value === format)?.label;
  if (formatLabel) parts.push(`결과물 형식: ${formatLabel}`);
  // 템플릿 정보는 클라이언트가 보낸 값이 아니라 서버의 템플릿 데이터에서 가져온다.
  const t = templateSlug ? getTemplate(templateSlug) : undefined;
  if (t) {
    parts.push(
      `사용자가 선택한 템플릿: ${t.name} (분위기와 구성을 참고). 템플릿 카드 구성: ${t.slides.map((s) => s.title).join(" / ")}`,
    );
  }
  return parts.join("\n\n");
}

// 신뢰 경계: 클라이언트 입력을 검증하고 크기를 제한한다.
function parseBody(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const { messages, format, template } = body as Record<string, unknown>;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) return null;
  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    if (m.content.length > 8000) return null;
    clean.push({ role: m.role, content: m.content });
  }
  if (clean[clean.length - 1].role !== "user") return null;
  const validFormat = FORMATS.some((f) => f.value === format && f.value !== "all") ? (format as Format) : null;
  return { messages: clean, format: validFormat, template: typeof template === "string" ? template : null };
}

export async function POST(req: Request) {
  const key = process.env.EXAONE_API_KEY;
  if (!key) return Response.json({ error: "서버에 EXAONE_API_KEY가 설정되지 않았습니다." }, { status: 500 });

  const input = parseBody(await req.json().catch(() => null));
  if (!input) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });

  // 첫 요청은 방향 설정 질문, 그 이후(답변/수정 요청)는 개요 작성
  const mode = input.messages.some((m) => m.role === "assistant") ? "outline" : "questions";

  const upstream = await fetch(EXAONE_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: systemPrompt(mode, input.format, input.template) }, ...input.messages],
      stream: true,
      // max_tokens는 생각(reasoning) 토큰을 포함한다
      max_tokens: mode === "questions" ? 4096 : 8192,
      reasoning_effort: mode === "questions" ? "low" : "high",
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
  return new Response(upstream.body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Agent-Mode": mode },
  });
}
