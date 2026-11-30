"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Composer,
  gradientBtn,
  OutlineCards,
  Preparing,
  pill,
  QuestionForm,
  StepLine,
  TemplateChip,
} from "@/app/_components/agent-ui";
import { HeroArt } from "@/app/_components/hero-art";
import { Icon, type IconName } from "@/app/_components/icons";
import { assignImages, SlideView } from "@/app/_components/slide";
import { streamAgent } from "@/app/_lib/agent-client";
import {
  parseOutline,
  parseQuestions,
  type Outline,
  type QuestionSet,
} from "@/app/_lib/agent-parse";
import { saveDoc } from "@/app/_lib/docs";
import { templates, type Format, type Template } from "@/app/_lib/templates";
import { useImages } from "@/app/_lib/use-images";

type Mode = "questions" | "outline";
type Msg = {
  id: number;
  role: "user" | "assistant";
  content: string;
  reasoning?: string;
  mode?: Mode;
  error?: string;
  withTemplate?: boolean;
  answers?: { q: string; a: string }[];
};

const formats: { label: string; icon: IconName; value?: Format }[] = [
  { label: "프레젠테이션", icon: "presentation", value: "presentation" },
  { label: "문서", icon: "doc", value: "document" },
  { label: "웹 페이지", icon: "webpage", value: "webpage" },
  { label: "캐러셀", icon: "carousel", value: "carousel" },
  { label: "이미지", icon: "imageSmall" },
  { label: "다듬기", icon: "wand" },
  { label: "가져오기", icon: "import" },
];

function UserBubble({
  m,
  template,
  templateImage,
}: {
  m: Msg;
  template: Template | null;
  templateImage?: string;
}) {
  return (
    <div className="flex flex-col items-end gap-2">
      {m.withTemplate && template && (
        <TemplateChip small template={template} image={templateImage} />
      )}
      {m.answers ? (
        <div className="w-full rounded-xl border border-[#d9e3f5] bg-[#eef3fb] px-3.5 py-3 text-[11.5px] leading-[18px] text-[#1d2547]">
          {m.answers.map((x, i) => (
            <div key={i} className={i ? "mt-2" : ""}>
              <p className="font-semibold">{x.q}</p>
              <p
                className={
                  x.a === "Gamma에서 선택" ? "italic text-[#5b6280]" : ""
                }
              >
                {x.a}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="max-w-[90%] whitespace-pre-wrap rounded-xl border border-[#d9e3f5] bg-[#eef3fb] px-3 py-2 text-[12px] leading-[19px] text-[#1d2547]">
          {m.content}
        </p>
      )}
    </div>
  );
}

export function AgentChat({
  initialPrompt,
  template: initialTemplate,
  templateImage,
}: {
  initialPrompt?: string;
  template: Template | null;
  templateImage?: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [format, setFormat] = useState<Format | null>(null);
  const [template, setTemplate] = useState(initialTemplate);
  // 계획 검토에서 고르는 디자인 템플릿 (기본: 첨부한 템플릿 → 없으면 첫 번째)
  const [designSlug, setDesignSlug] = useState(
    initialTemplate?.slug ?? templates[0].slug,
  );
  const [streaming, setStreaming] = useState(false);
  const [creating, setCreating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const design = templates.find((t) => t.slug === designSlug) ?? templates[0];
  const designImages = useImages([design.imageQuery]);

  // 중괄호 필수: 최신 브라우저의 scrollIntoView는 Promise를 반환하므로 그대로 return하면 React 경고가 난다
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const patchLast = (fn: (m: Msg) => Msg) =>
    setMessages((ms) => ms.map((m, i) => (i === ms.length - 1 ? fn(m) : m)));

  async function send(
    text: string,
    mode: Mode,
    history: Msg[] = messages,
    answers?: Msg["answers"],
  ) {
    const user: Msg = {
      id: Date.now(),
      role: "user",
      content: text,
      withTemplate: history.length === 0 && !!template,
      answers,
    };
    const next = [...history, user];
    setMessages([
      ...next,
      { id: Date.now() + 1, role: "assistant", content: "", mode },
    ]);
    setInput("");
    setStreaming(true);

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const error = await streamAgent(
      {
        mode,
        // 오류가 난 이전 응답은 대화 기록에서 제외
        messages: next
          .filter((m) => !m.error && m.content)
          .map(({ role, content }) => ({ role, content })),
        format,
        template: template?.slug,
      },
      ({ reasoning, content }) =>
        patchLast((m) => ({
          ...m,
          reasoning: (m.reasoning ?? "") + reasoning,
          content: m.content + content,
        })),
      ctrl.signal,
    );
    patchLast((m) => {
      if (error) return { ...m, error };
      // 질문 단계인데 JSON을 못 만들었으면 일반 답변(개요 형식)으로 보여준다
      return m.mode === "questions" && !parseQuestions(m.content)
        ? { ...m, mode: "outline" }
        : m;
    });
    setStreaming(false);
  }

  // 홈에서 ?q= 로 넘어오면 자동으로 시작 (StrictMode 이중 실행 방지)
  useEffect(() => {
    if (initialPrompt && !started.current) {
      started.current = true;
      void send(initialPrompt, "questions", []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 최초 1회만 실행
  }, []);

  // 현재 오른쪽 패널에 보여줄 것: 가장 최근 어시스턴트 응답 기준
  const lastAssistantIndex = messages.findLastIndex(
    (m) => m.role === "assistant" && !m.error,
  );
  const lastAssistant = messages[lastAssistantIndex];
  const pendingQuestions: QuestionSet | null =
    lastAssistant?.mode === "questions" &&
    lastAssistantIndex === messages.length - 1
      ? parseQuestions(lastAssistant.content)
      : null;
  const outlineMsg = lastAssistant?.mode === "outline" ? lastAssistant : null;
  const outline: Outline | null = outlineMsg
    ? parseOutline(outlineMsg.content)
    : null;
  const outlineStreaming =
    streaming && !!outlineMsg && lastAssistantIndex === messages.length - 1;
  const panel: "form" | "plan" | null =
    pendingQuestions && !streaming
      ? "form"
      : outlineMsg && (outline?.cards.length || outlineStreaming)
        ? "plan"
        : null;

  // 생성: 문서를 저장하고 편집기로 이동 → 편집기에서 EXAONE이 슬라이드를 만든다
  function create() {
    if (!outline?.cards.length) return;
    setCreating(true);
    const id = crypto.randomUUID();
    saveDoc({
      id,
      title: outline.title || "제목 없는 문서",
      templateSlug: design.slug,
      outline,
      slides: [],
      status: "pending",
    });
    router.push(`/docs/${id}`);
  }

  const submitComposer = () => {
    const text = input.trim();
    // 설정 양식이 열려 있으면 직접 입력한 내용을 답변으로 보고 개요 작성으로 진행
    send(text, messages.length === 0 ? "questions" : "outline");
  };

  // ── 1) 프롬프트 입력 화면 ──
  if (messages.length === 0) {
    return (
      <main className="relative flex h-screen flex-col items-center overflow-y-auto bg-[#fafbfd] px-4">
        <Link
          href="/"
          aria-label="홈"
          className="absolute left-3 top-3 grid size-7 place-items-center rounded-md border border-[#e3e6ee] bg-white text-[#3b4260]"
        >
          <Icon name="home" size={14} />
        </Link>
        <div className="flex w-full max-w-[588px] flex-col items-center pt-[22vh]">
          <HeroArt />
          <h1 className="mt-6 text-[33px] font-bold tracking-tight text-[#1d2547]">
            여러분의 이야기를 들려주세요
          </h1>
          <div className="mt-6 w-full">
            <Composer
              hero
              value={input}
              onChange={setInput}
              onSubmit={submitComposer}
              placeholder="이 보고서에서 가장 놀라운 5가지 발견을 뽑아 6장의 카드로 구성된 LinkedIn 캐러셀로 만들어 주세요. 첫 번째 카드에는 훅을, 마지막 카드에는 CTA를 넣어 주세요."
            >
              {template && (
                <TemplateChip
                  template={template}
                  image={templateImage}
                  onRemove={() => setTemplate(null)}
                />
              )}
            </Composer>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {formats.map((f) => (
            <button
              key={f.label}
              type="button"
              disabled={!f.value}
              onClick={() =>
                f.value && setFormat(format === f.value ? null : f.value)
              }
              className={`${pill} h-8 disabled:cursor-default ${format && format === f.value ? "border-[#7c5cf0] bg-[#f1ecff] text-[#5b3fd6] hover:bg-[#f1ecff]" : ""}`}
            >
              <Icon name={f.icon} size={15} />
              {f.label}
            </button>
          ))}
        </div>
      </main>
    );
  }

  // 채팅 메시지 목록 (가운데 모드 / 왼쪽 패널 모드 공용)
  const chat = messages.map((m, i) => {
    const isLast = i === messages.length - 1;
    if (m.role === "user")
      return (
        <UserBubble
          key={m.id}
          m={m}
          template={template}
          templateImage={templateImage}
        />
      );
    if (m.error) {
      return (
        <div
          key={m.id}
          className="flex items-center gap-3 rounded-xl border border-[#f3c6c6] bg-[#fff5f5] px-3.5 py-2.5 text-[12px] text-[#b42318]"
        >
          {m.error}
          {isLast && (
            <button
              type="button"
              onClick={() =>
                send(
                  messages[i - 1].content,
                  m.mode ?? "outline",
                  messages.slice(0, i - 1),
                  messages[i - 1].answers,
                )
              }
              className="ml-auto shrink-0 font-semibold underline"
            >
              다시 시도
            </button>
          )}
        </div>
      );
    }
    const busy = isLast && streaming;
    if (m.mode === "questions") {
      const qs = parseQuestions(m.content);
      if (busy || !qs)
        return (
          <Preparing
            key={m.id}
            label={m.content ? "설정 양식 준비하는 중" : "준비하는 중"}
            reasoning={m.reasoning}
          />
        );
      return (
        <div key={m.id} className="flex flex-col gap-2">
          <StepLine icon="folder">설정 양식 열림</StepLine>
          <p className="rounded-xl border border-[#e3e6ee] bg-white px-3.5 py-3 text-[12px] leading-[19px] text-[#1d2547]">
            {qs.intro ? `${qs.intro} ` : ""}폼을 열었어요. 답을 주시면 그에 맞춰
            아웃라인을 만들게요.
          </p>
        </div>
      );
    }
    // 개요 단계
    const o = parseOutline(m.content);
    return (
      <div key={m.id} className="flex flex-col gap-2">
        <StepLine icon="checkCircle">
          선택한 &quot;{design.name}&quot; 템플릿 준비됨
        </StepLine>
        {busy ? (
          <Preparing
            label={
              o.cards.length
                ? `개요 작성 중 · ${o.cards.length}장`
                : "개요 작성 준비하는 중"
            }
            reasoning={m.reasoning}
          />
        ) : o.cards.length ? (
          <>
            <StepLine icon="checkCircle">플랜 문서 생성됨</StepLine>
            <div className="rounded-xl border border-[#e3e6ee] bg-white px-3.5 py-3 text-[12px] leading-[19px] text-[#1d2547]">
              <p>
                {o.cards.length}장 아웃라인입니다. 오른쪽에서 확인해 보시고,
                바꾸고 싶은 부분이 있으면 말씀해 주세요. 마음에 드시면 생성
                버튼을 눌러 주세요.
              </p>
              <div className="mt-2.5 flex items-center gap-2.5 rounded-lg border border-[#e3e6ee] p-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#eef1fb] text-[#3b5bdb]">
                  <Icon name="doc" size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11.5px] font-semibold">
                    {o.title || "개요"}
                  </span>
                  <span className="block text-[10.5px] text-[#8a91a8]">
                    {o.cards.length}개의 슬라이드로 구성된 개요
                  </span>
                </span>
              </div>
            </div>
            {isLast && (
              <button
                type="button"
                onClick={create}
                disabled={creating}
                className={`${pill} h-8 self-end px-4 text-[12px]`}
              >
                생성
              </button>
            )}
          </>
        ) : (
          // 모델이 개요 형식을 지키지 않은 일반 답변
          <p className="whitespace-pre-wrap rounded-xl border border-[#e3e6ee] bg-white px-3.5 py-3 text-[12px] leading-[19px] text-[#1d2547]">
            {m.content.trim() || "응답이 비어 있습니다."}
          </p>
        )}
      </div>
    );
  });

  const header = (
    <header className="flex h-11 shrink-0 items-center gap-2.5 px-3">
      <Link
        href="/"
        aria-label="홈"
        className="grid size-7 place-items-center rounded-md border border-[#e3e6ee] bg-white text-[#3b4260]"
      >
        <Icon name="home" size={14} />
      </Link>
      <span className="truncate text-[12.5px] font-semibold text-[#1d2547]">
        {outline?.title || "제목 없는 채팅"}
      </span>
    </header>
  );

  // ── 2) 준비 중 (가운데 채팅) ──
  if (!panel) {
    return (
      <main className="flex h-screen flex-col bg-[#fafbfd]">
        <div className="flex items-center pr-3">
          {header}
          <span className="ml-auto grid size-7 place-items-center rounded-full bg-[#55555f] text-[10px] font-semibold text-white">
            KW
          </span>
        </div>
        <div className="flex-1 overflow-y-auto px-4">
          <div className="mx-auto flex max-w-[520px] flex-col gap-5 py-6">
            {chat}
            <div ref={endRef} />
          </div>
        </div>
        <div className="shrink-0 px-4 pb-4">
          <div className="mx-auto max-w-[520px]">
            <Composer
              value={input}
              onChange={setInput}
              onSubmit={submitComposer}
              disabled={streaming}
            />
          </div>
        </div>
      </main>
    );
  }

  // ── 3) 왼쪽 채팅 + 오른쪽 설정 양식 / 계획 검토 ──
  return (
    <main className="flex h-screen bg-[#fafbfd]">
      <aside className="flex w-[300px] shrink-0 flex-col">
        {header}
        <div className="flex-1 overflow-y-auto px-3">
          <div className="flex flex-col gap-4 py-3">
            {chat}
            <div ref={endRef} />
          </div>
        </div>
        <div className="shrink-0 p-3">
          <Composer
            compact
            value={input}
            onChange={setInput}
            onSubmit={submitComposer}
            disabled={streaming}
            placeholder="에이전트에게 메시지를 보내보세요"
          />
        </div>
      </aside>

      <section className="relative my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#b9c8f7] bg-white">
        <div className="flex h-10 shrink-0 items-center border-b border-[#eef0f5] px-3">
          <span className="flex h-7 items-center gap-2 rounded-md border border-[#e3e6ee] px-2.5 text-[12px] font-semibold text-[#1d2547]">
            <Icon name={panel === "form" ? "list" : "doc"} size={13} />
            {panel === "form" ? "설정" : "플랜"}
          </span>
        </div>

        {panel === "form" && pendingQuestions && (
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="mx-auto max-w-[560px]">
              <h2 className="text-[18px] font-bold text-[#1d2547]">
                방향을 정해 볼까요?
              </h2>
              <p className="mb-5 mt-1 text-[12.5px] text-[#6b7290]">
                답변에 맞춰 개요를 만들어 드릴게요. 모르는 항목은 비워 두셔도
                됩니다.
              </p>
              <QuestionForm
                set={pendingQuestions}
                onSubmit={(text, answers) =>
                  send(text, "outline", messages, answers)
                }
              />
            </div>
          </div>
        )}

        {panel === "plan" && (
          <>
            <div className="relative flex-1 overflow-y-auto px-6 pb-24 pt-6">
              <div className="mx-auto flex max-w-[760px] gap-6">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center">
                    <h2 className="text-[17px] font-bold text-[#1d2547]">
                      계획 검토
                    </h2>
                  </div>
                  <p className="mb-2 mt-4 text-[11.5px] font-semibold text-[#6b7290]">
                    개요
                  </p>
                  {outline && (
                    <OutlineCards
                      outline={outline}
                      streaming={outlineStreaming}
                    />
                  )}
                </div>
                <div className="w-[190px] shrink-0 pt-[46px]">
                  <p className="mb-2 text-[11.5px] font-semibold text-[#6b7290]">
                    디자인 및 스타일
                  </p>
                  <div className="rounded-lg border border-[#e6e9f0] p-2.5">
                    <p className="mb-1.5 text-[10.5px] text-[#8a91a8]">
                      템플릿 제안
                    </p>
                    <div className="overflow-hidden rounded-md ring-1 ring-black/10">
                      <SlideView
                        slide={design.slides[0]}
                        theme={design.theme}
                        image={
                          assignImages(
                            design.slides,
                            [designImages[design.imageQuery] ?? ""].filter(
                              Boolean,
                            ),
                          )[0]
                        }
                        sizes="200px"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#1d2547]">
                      {design.name}
                    </p>
                    <select
                      value={designSlug}
                      onChange={(e) => setDesignSlug(e.target.value)}
                      aria-label="템플릿 선택"
                      className="mt-2 h-7 w-full rounded-full border border-[#e3e6ee] bg-white px-2.5 text-[11px] text-[#3b4260] outline-none"
                    >
                      {templates.map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <p className="mb-1.5 mt-3 text-[10.5px] text-[#8a91a8]">
                      이미지 출처
                    </p>
                    <span className="flex h-7 items-center gap-1.5 rounded-full border border-[#e3e6ee] px-2.5 text-[11px] text-[#3b4260]">
                      <Icon name="imageSmall" size={12} />
                      Pixabay 사진
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {outlineStreaming && (
              <div className="pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2">
                <div className="flex items-center gap-2 rounded-full border-2 border-[#b9c8f7] bg-white px-3.5 py-1.5 shadow-[0_4px_16px_rgba(40,70,180,0.15)]">
                  <Preparing label="개요 작성 중..." />
                </div>
              </div>
            )}
            <div className="pointer-events-none relative -mt-16 flex h-16 shrink-0 items-center justify-center bg-gradient-to-t from-white via-white/90 to-transparent">
              <button
                type="button"
                onClick={create}
                disabled={
                  outlineStreaming || creating || !outline?.cards.length
                }
                className={`${gradientBtn} pointer-events-auto flex h-9 items-center gap-1.5 px-10 text-[13px]`}
              >
                <Icon name="sparkles" size={14} />
                {creating ? "생성 준비 중..." : "생성"}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
