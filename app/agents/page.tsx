import { Suspense } from "react";
import { getTemplateImages } from "@/app/_lib/template-images";
import { getTemplate } from "@/app/_lib/templates";
import { AgentChat } from "./agent-chat";

export const metadata = { title: "에이전트 | Gamma" };

// searchParams는 요청 시점 데이터라 Suspense 안에서 읽는다 (Cache Components).
async function AgentLoader({ searchParams }: { searchParams: PageProps<"/agents">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 4000) : undefined;
  const template = typeof sp.template === "string" ? (getTemplate(sp.template) ?? null) : null;
  const images = template ? await getTemplateImages(template) : [];
  return <AgentChat initialPrompt={q} template={template} templateImage={images[0]} />;
}

export default function AgentsPage({ searchParams }: PageProps<"/agents">) {
  return (
    <Suspense fallback={<div className="h-screen bg-[#fafbfd]" />}>
      <AgentLoader searchParams={searchParams} />
    </Suspense>
  );
}
