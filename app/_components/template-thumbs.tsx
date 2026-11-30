// 추천 템플릿 썸네일: 이미지 에셋 없이 CSS로 그린 미니 프리뷰
const base = "relative h-[68px] w-[124px] overflow-hidden rounded-[4px] ring-1 ring-black/10";

function PumpkinSpice() {
  return (
    <div className={`${base} bg-[#3a2a22]`}>
      <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_40%_40%,#f3c27a,#b8642a_45%,#5b2f17_80%)]" />
      <p className="absolute left-2 top-2 font-mono text-[9px] leading-[11px] tracking-wide text-[#f1e3d0]">
        PUMPKIN
        <br />
        SEASON
        <br />
        PLAYBOOK
      </p>
    </div>
  );
}

function Rally() {
  return (
    <div className={`${base} bg-[#0d0d1f]`}>
      <p className="absolute left-2 top-1.5 text-[7px] font-black leading-[8px] text-white">
        SKO 2027: OWN
        <br />
        THE FIRST 30 DAYS
      </p>
      <span className="absolute bottom-3 left-2 bg-[#f5d90a] px-0.5 text-[13px] font-black leading-none text-black">30</span>
      <div className="absolute right-2 top-3 size-11 rounded-full border-2 border-[#2b7bff] shadow-[0_0_10px_#2b7bff]">
        <div className="absolute left-1/2 top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-full rotate-45 bg-[#ff3d3d]" />
      </div>
    </div>
  );
}

function Swatchbook() {
  return (
    <div className={`${base} bg-white`}>
      <p className="absolute left-2 top-1.5 text-[8px] font-bold leading-[8px] text-black">
        Rebrand
        <br />
        proposal
        <br />
        for Harbor
        <br />& Vine
      </p>
      <div className="absolute bottom-2 right-2 top-3 w-7 rounded-t-full bg-[#2d4a3e]" />
      <div className="absolute bottom-2 left-2 flex gap-1">
        {["#c9c3f5", "#c9c3f5", "#c9c3f5"].map((c, i) => (
          <span key={i} className="h-1 w-4 rounded-full" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

function Toner() {
  return (
    <div className={`${base} bg-[#efefef] px-1.5 pt-1`}>
      {["#111", "#9a9a9a", "#bdbdbd"].map((c) => (
        <p key={c} className="text-[15px] font-black leading-[15px] tracking-tight" style={{ color: c }}>
          PAPER JAM
        </p>
      ))}
    </div>
  );
}

function Kaboom() {
  return (
    <div className={`${base} bg-[#f6f0e3]`}>
      <div className="absolute right-3 top-4 size-10 rounded-full bg-[conic-gradient(#ff4d2e,#ffb200,#2bb3ff,#7a3cff,#ff4d2e)] blur-[1px]" />
      <p className="absolute left-1.5 top-6 text-[16px] font-black italic leading-none tracking-tight text-[#1a1a1a]">FIZZWILD</p>
    </div>
  );
}

function Slipway() {
  return (
    <div className={`${base} bg-[#0f5a4e]`}>
      <p className="absolute left-1.5 top-2 w-[55px] font-serif text-[6.5px] font-bold leading-[7px] text-white">
        Getting Pereira Boat Works paid the day a boat splashes
      </p>
      <div className="absolute inset-y-0 right-0 w-[56%] bg-[linear-gradient(180deg,#9cc5ea_0%,#d9e6f2_45%,#4a7fb0_70%,#2b5c8a_100%)]">
        <div className="absolute bottom-3 left-3 h-4 w-8 rounded-b-lg bg-white" />
      </div>
    </div>
  );
}

export const templates = [
  { name: "Pumpkin Spice", Thumb: PumpkinSpice },
  { name: "Rally", Thumb: Rally },
  { name: "Swatchbook", Thumb: Swatchbook },
  { name: "Toner", Thumb: Toner },
  { name: "Kaboom", Thumb: Kaboom },
  { name: "Slipway", Thumb: Slipway },
];
