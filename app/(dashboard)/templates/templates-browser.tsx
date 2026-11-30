"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/app/_components/icons";
import { assignImages, SlideView } from "@/app/_components/slide";
import { CATEGORIES, FORMATS, TOPICS, templates, type Format, type Template } from "@/app/_lib/templates";
import { useSavedSlides } from "@/app/_lib/use-saved-slides";

export const formatIcon: Record<Format | "all", IconName> = {
  all: "grid",
  presentation: "stack",
  document: "doc",
  carousel: "carousel",
  webpage: "webpage",
};

function NavLink({ icon, label, active, href = "#" }: { icon: IconName; label: string; active?: boolean; href?: string }) {
  return (
    <Link
      href={href}
      className={`flex h-[30px] items-center gap-2.5 rounded-md px-2.5 text-[12.5px] text-[#1d2547] ${active ? "bg-[#dfe7f6]" : "hover:bg-black/5"}`}
    >
      <Icon name={icon} size={14} />
      {label}
    </Link>
  );
}

// 접기/펼치기는 네이티브 <details>로 처리
function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-t border-[#e3e6ee] py-3 first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center px-2 text-[13px] font-bold text-[#1d2547] [&::-webkit-details-marker]:hidden">
        {title}
        <Icon name="chevronUp" size={15} className="ml-auto transition-transform group-[:not([open])]:rotate-180" />
      </summary>
      <div className="mt-2 flex flex-col">{children}</div>
    </details>
  );
}

function CheckList({
  items,
  selected,
  onToggle,
  count,
}: {
  items: string[];
  selected: string[];
  onToggle: (v: string) => void;
  count: (v: string) => number;
}) {
  return items.map((c) => (
    <label key={c} className="flex h-[27px] cursor-pointer items-center gap-2.5 rounded px-2 text-[12.5px] text-[#1d2547] hover:bg-black/5">
      <input type="checkbox" checked={selected.includes(c)} onChange={() => onToggle(c)} className="size-3.5 accent-[#2f4bd1]" />
      {c}
      <span className="ml-auto text-[11px] text-[#8a91a8]">{count(c)}</span>
    </label>
  ));
}

function matches(t: Template, q: string, format: Format | "all", cats: string[], topics: string[]) {
  const text = [t.name, ...t.slides.map((s) => s.title), ...t.categories, ...t.topics].join(" ").toLowerCase();
  return (
    (format === "all" || t.format === format) &&
    (cats.length === 0 || cats.some((c) => t.categories.includes(c))) &&
    (topics.length === 0 || topics.some((c) => t.topics.includes(c))) &&
    text.includes(q.trim().toLowerCase())
  );
}

// 썸네일에도 사용자가 저장한 수정본을 반영
function Cover({ t, images }: { t: Template; images: string[] }) {
  const { slides } = useSavedSlides(t.slug, t.slides);
  return <SlideView slide={slides[0]} theme={t.theme} image={assignImages(slides, images)[0]} sizes="300px" />;
}

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function TemplatesBrowser({ imagesBySlug }: { imagesBySlug: Record<string, string[]> }) {
  const [q, setQ] = useState("");
  const [format, setFormat] = useState<Format | "all">("all");
  const [cats, setCats] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);

  const visible = templates.filter((t) => matches(t, q, format, cats, topics));

  return (
    <>
      <aside className="flex w-[256px] shrink-0 flex-col overflow-y-auto border-r border-[#e6e9f0] bg-[#f7f8fb] px-2.5 py-3">
        <h2 className="mb-2 px-1.5 text-[13.5px] font-bold text-[#1d2547]">워크스페이스</h2>
        <nav className="flex flex-col gap-px">
          <NavLink icon="layers" label="워크스페이스 템플릿" />
          <NavLink icon="clock" label="최근" />
          <NavLink icon="userCircle" label="생성자: 나" />
          <NavLink icon="archive" label="보관됨" />
        </nav>

        <h2 className="mb-2 mt-5 px-1.5 text-[13.5px] font-bold text-[#1d2547]">살펴보기</h2>
        <NavLink icon="grid" label="템플릿 살펴보기" href="/templates" active />

        <div className="mt-4 border-t border-[#e3e6ee] pt-4">
          <p className="mb-2 px-2 text-[12px] text-[#8a91a8]">필터</p>
          <FilterSection title="형식">
            {FORMATS.map((f) => (
              <label key={f.value} className="flex h-[27px] cursor-pointer items-center gap-2.5 rounded px-2 text-[12.5px] text-[#1d2547] hover:bg-black/5">
                <input
                  type="radio"
                  name="format"
                  checked={format === f.value}
                  onChange={() => setFormat(f.value)}
                  className="size-3.5 accent-[#2f4bd1]"
                />
                <Icon name={formatIcon[f.value]} size={15} />
                {f.label}
              </label>
            ))}
          </FilterSection>
          <FilterSection title="카테고리">
            <CheckList
              items={CATEGORIES}
              selected={cats}
              onToggle={(v) => setCats(toggle(cats, v))}
              count={(c) => templates.filter((t) => t.categories.includes(c)).length}
            />
          </FilterSection>
          <FilterSection title="주제">
            <CheckList
              items={TOPICS}
              selected={topics}
              onToggle={(v) => setTopics(toggle(topics, v))}
              count={(c) => templates.filter((t) => t.topics.includes(c)).length}
            />
          </FilterSection>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto bg-white px-5 pb-16 pt-5">
        <h1 className="flex items-center gap-2 text-[14px] font-bold text-[#1d2547]">
          <Icon name="grid" size={16} />
          템플릿 살펴보기
        </h1>
        <p className="mt-1.5 text-[13px] text-[#3b4260]">빠르게 시작할 수 있도록 설계된 템플릿</p>

        <div className="mt-4 flex items-center">
          <label className="flex h-[30px] w-full max-w-[420px] items-center gap-2 rounded-md border border-[#d9dde6] px-2.5 focus-within:border-[#4b6bfb]">
            <Icon name="search" size={14} className="text-[#8a91a8]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="템플릿 검색"
              className="w-full bg-transparent text-[12.5px] text-[#1d2547] outline-none placeholder:text-[#8a91a8]"
            />
          </label>
          <button className="ml-auto flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1d2547]">
            <Icon name="sortDesc" size={15} />
            추천
            <Icon name="chevronDown" size={14} />
          </button>
        </div>

        {visible.length ? (
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-4 gap-y-5">
            {visible.map((t) => (
              <li key={t.slug}>
                <Link href={`/templates/${t.slug}`} className="group block">
                  <div className="overflow-hidden rounded-md ring-1 ring-black/10 transition group-hover:shadow-md group-hover:ring-2 group-hover:ring-[#4b6bfb]">
                    <Cover t={t} images={imagesBySlug[t.slug] ?? []} />
                  </div>
                  <span className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#1d2547]">
                    <Icon name={formatIcon[t.format]} size={13} className="text-[#6b7290]" />
                    {t.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-16 text-center text-[13px] text-[#8a91a8]">조건에 맞는 템플릿이 없습니다.</p>
        )}
      </main>
    </>
  );
}
