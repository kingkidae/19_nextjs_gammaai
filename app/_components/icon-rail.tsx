"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

const railItems: { label: string; icon: IconName; href: string }[] = [
  { label: "홈", icon: "home", href: "/" },
  { label: "미디어", icon: "image", href: "/media/images" },
  { label: "템플릿", icon: "layers", href: "/templates" },
  { label: "사용자 지정", icon: "palette", href: "#" },
  { label: "설정", icon: "settings", href: "#" },
  { label: "더 보기", icon: "dots", href: "#" },
];

function isActive(pathname: string, href: string) {
  if (href === "#") return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/"));
}

export function IconRail() {
  const pathname = usePathname();

  return (
    <nav className="flex w-[57px] shrink-0 flex-col items-center border-r border-[#e6e9f0] bg-[#f4f6fa] py-4">
      {/* 로고 */}
      <Link href="/" className="mb-5 flex flex-col items-center">
        <span className="bg-[linear-gradient(135deg,#7aa7ff,#3a4fd8)] bg-clip-text text-[22px] font-black leading-none text-transparent">G</span>
        <span className="mt-0.5 h-0.5 w-3 rounded-full bg-[#7aa7ff]" />
      </Link>

      <ul className="flex flex-col items-center gap-3">
        {railItems.map((it) => {
          const active = isActive(pathname, it.href);
          return (
            <li key={it.label}>
              <Link href={it.href} className="flex w-[52px] flex-col items-center gap-1 text-[9.5px] text-[#3b4260]">
                <span
                  className={`grid size-[30px] place-items-center rounded-lg ${
                    active ? "bg-[#dfe7f6] text-[#2f4bd1]" : "text-[#3b4260] hover:bg-black/5"
                  }`}
                >
                  <Icon name={it.icon} size={16} />
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto flex flex-col items-center gap-4 text-[#3b4260]">
        <Icon name="userPlus" size={17} />
        <Icon name="feedback" size={17} />
        <div className="relative mt-2 grid size-[26px] place-items-center rounded-full bg-[#55555f] text-[10px] font-semibold text-white">
          KW
          <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#f4f6fa] bg-[#222]" />
        </div>
      </div>
    </nav>
  );
}
