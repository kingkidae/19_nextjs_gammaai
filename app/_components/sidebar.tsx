import { Icon, type IconName } from "./icons";

export function NavItem({ icon, label, hint, active }: { icon: IconName; label: string; hint?: string; active?: boolean }) {
  return (
    <a
      href="#"
      className={`flex h-[30px] items-center gap-2.5 rounded-md px-2.5 text-[13px] text-[#1d2547] ${
        active ? "bg-[#dfe7f6]" : "hover:bg-black/5"
      }`}
    >
      <Icon name={icon} size={15} />
      {label}
      {hint && <span className="text-[#8a91a8]">{hint}</span>}
    </a>
  );
}

export function Sidebar() {
  return (
    <aside className="flex w-[256px] shrink-0 flex-col border-r border-[#e6e9f0] bg-[#f7f8fb] px-2.5 py-3">
      {/* 워크스페이스 */}
      <button className="mb-2 flex items-center gap-2 px-1.5 text-left">
        <span className="grid size-[26px] place-items-center rounded-full bg-[#55555f] text-[10px] font-semibold text-white">KW</span>
        <span className="leading-tight">
          <span className="block text-[12px] text-[#1d2547]">KID K&apos;s Workspace</span>
          <span className="block text-[10px] text-[#8a91a8]">Free</span>
        </span>
        <Icon name="chevronDown" size={14} className="ml-1 text-[#3b4260]" />
      </button>

      <div className="flex flex-col gap-px border-b border-[#e3e6ee] pb-2">
        <NavItem icon="plus" label="생성하기" active />
        <NavItem icon="chat" label="최근 채팅" />
        <NavItem icon="stack" label="최근 gammas 문서" />
      </div>

      <div className="flex flex-col gap-px border-b border-[#e3e6ee] py-2">
        <NavItem icon="search" label="검색" hint="Ctrl+K" />
        <NavItem icon="stack" label="모두" />
        <NavItem icon="users" label="나와 공유됨" />
        <NavItem icon="globe" label="사이트" />
        <NavItem icon="code" label="API 생성됨" />
      </div>

      {/* 폴더 */}
      <div className="border-b border-[#e3e6ee] py-3">
        <div className="mb-2 flex items-center px-2 text-[11px] text-[#3b4260]">
          <span className="font-semibold">폴더</span>
          <a href="#" className="ml-auto">모두 보기</a>
          <Icon name="plus" size={13} className="ml-3" />
        </div>
        <div className="rounded-lg border border-dashed border-[#dde1ea] p-4">
          {[140, 100].map((w) => (
            <div key={w} className="mb-2.5 flex items-center gap-2 text-[#c7ccd8]">
              <Icon name="folder" size={14} />
              <span className="h-1.5 rounded-full bg-[#dfe2ea]" style={{ width: w }} />
            </div>
          ))}
          <p className="mt-3 text-[11.5px] leading-[18px] text-[#6b7290]">관련된 gammas 문서를 묶어서 모두 한번에 공유해 보세요.</p>
          <a href="#" className="mt-2 block text-[11.5px] font-medium text-[#2f63e0]">폴더 생성하기</a>
        </div>
      </div>

      <div className="py-2">
        <NavItem icon="trash" label="휴지통" />
      </div>

      <a href="#" className="mt-auto flex items-center gap-2 px-2.5 text-[12px] text-[#1d2547]">
        <Icon name="devices" size={15} />
        Use Gamma anywhere
        <span className="flex gap-0.5 text-[10px]">
          <span className="text-[#36c5f0]">✚</span>
          <span className="text-[#d97757]">✳</span>
          <span className="text-[#444]">❂</span>
        </span>
      </a>
    </aside>
  );
}
