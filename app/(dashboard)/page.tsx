import Link from "next/link";
import { HeroArt } from "@/app/_components/hero-art";
import { Icon, type IconName } from "@/app/_components/icons";
import { RecentTabs } from "@/app/_components/recent-tabs";
import { Sidebar } from "@/app/_components/sidebar";
import { templates } from "@/app/_components/template-thumbs";

const formats: { label: string; icon: IconName }[] = [
  { label: "프레젠테이션", icon: "presentation" },
  { label: "문서", icon: "doc" },
  { label: "웹 페이지", icon: "webpage" },
  { label: "캐러셀", icon: "carousel" },
  { label: "이미지", icon: "imageSmall" },
  { label: "다듬기", icon: "wand" },
  { label: "가져오기", icon: "import" },
];

const pill =
  "flex items-center gap-1.5 rounded-full border border-[#e3e6ee] bg-white px-3.5 text-[13px] font-semibold text-[#1d2547] hover:bg-[#f4f6fa]";

export default function Home() {
  return (
    <>
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-y-auto bg-[#fafbfd]">
          {/* 상단 바 */}
          <header className="flex items-center px-5 pt-5">
            <button className={`${pill} h-[31px]`}>
              <Icon name="sparkle" size={13} />더 많은 AI 사용을 위해 업그레이드
            </button>
            <div className="ml-auto flex items-center gap-2">
              <a href="#" className="mr-2 text-[13px] font-bold text-[#1d2547]">기존 생성기 사용</a>
              <button className={`${pill} h-[31px]`}>
                <Icon name="plus" size={14} />
                처음부터 새로 만들기
              </button>
              <button className={`${pill} h-[31px]`}>
                <Icon name="sparkle" size={13} className="text-[#1d2547]" />
                400
              </button>
            </div>
          </header>

          {/* 히어로 + 프롬프트 */}
          <section className="flex flex-col items-center px-4 pt-[150px]">
            <HeroArt />
            <h1 className="mt-6 text-[33px] font-bold tracking-tight text-[#1d2547]">여러분의 이야기를 들려주세요</h1>

            {/* JS 없이 GET 폼으로 /agents?q=... 에 전달 → 에이전트 채팅이 바로 시작된다 */}
            <form
              action="/agents"
              className="mt-6 w-full max-w-[588px] rounded-[18px] border border-[#dfe5f2] bg-white px-4 pb-3 pt-3 shadow-[0_2px_12px_rgba(40,60,140,0.06)]"
            >
              <textarea
                name="q"
                required
                rows={2}
                className="w-full resize-none overflow-hidden bg-transparent text-[14px] leading-[22px] text-[#1d2547] outline-none placeholder:text-[#8a91a8]"
                placeholder="[Granola 또는 Fathom]에서 [회사]와 나눈 가장 최근 통화의 녹취록을 활용해 팔로업 덱을 슬라이드 5장으로 만들어 주세요. 내용은 그들의 목표, 우리가 제공하는 도움, 제안된 다음 단계별 내용으로 구성해 주세요."
              />
              <div className="mt-2 flex items-center">
                <button type="button" aria-label="첨부" className="grid size-[30px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
                  <Icon name="plus" size={16} />
                </button>
                <div className="ml-auto flex items-center gap-3">
                  <Icon name="imageSmall" size={16} className="text-[#3b4260]" />
                  <span className="flex items-center gap-1 text-[12px] font-medium text-[#4b5be0]">
                    <span className="text-[9px] tracking-[-2px]">⠴</span> 표준
                  </span>
                  <button type="button" aria-label="음성 입력" className="grid size-[30px] place-items-center rounded-full border border-[#e3e6ee] text-[#1d2547]">
                    <Icon name="mic" size={15} />
                  </button>
                  <button type="submit" aria-label="보내기" className="grid size-[30px] place-items-center rounded-full bg-[#1d2547] text-white hover:bg-[#2f3a6b]">
                    <Icon name="arrowUp" size={16} />
                  </button>
                </div>
              </div>
            </form>

            {/* 형식 버튼 */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {formats.map((f) => (
                <button key={f.label} className={`${pill} h-8`}>
                  <Icon name={f.icon} size={15} />
                  {f.label}
                </button>
              ))}
            </div>

            {/* 추천 템플릿 */}
            <p className="mt-8 text-[12px] font-medium text-[#3b4260]">추천 템플릿</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-[10px]">
              {templates.map(({ name, Thumb }) => (
                <li key={name}>
                  <a href="#" className="block transition-transform hover:-translate-y-0.5">
                    <Thumb />
                    <span className="mt-1 block text-[11px] text-[#1d2547]">{name}</span>
                  </a>
                </li>
              ))}
            </ul>
            <Link href="/templates" className={`${pill} mt-4 h-7 px-3 text-[12px]`}>전체 템플릿 보기</Link>
          </section>

          <hr className="mt-20 border-[#e6e9f0]" />
          <div className="pt-5">
            <RecentTabs />
          </div>

        </main>
    </>
  );
}
