"use client";

import { useState } from "react";
import { Icon, type IconName } from "./icons";

const tabs: { label: string; icon: IconName }[] = [
  { label: "최근 gammas 문서", icon: "stack" },
  { label: "최근 채팅", icon: "chat" },
];

export function RecentTabs() {
  const [active, setActive] = useState(0);

  return (
    <section className="mx-auto w-full max-w-[820px] px-4 pb-16">
      <div className="flex gap-2">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setActive(i)}
            className={`flex h-[30px] items-center gap-2 rounded-md px-3 text-[13px] font-semibold text-[#1d2547] ${
              i === active ? "bg-[#dbe6f8]" : "hover:bg-black/5"
            }`}
          >
            <Icon name={t.icon} size={15} />
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid h-40 place-items-center rounded-xl bg-[#f0f2f6] text-[13px] text-[#7a8299]">
        {active === 0 ? "아직 만든 gammas 문서가 없습니다." : "최근 채팅이 없습니다."}
      </div>
    </section>
  );
}
