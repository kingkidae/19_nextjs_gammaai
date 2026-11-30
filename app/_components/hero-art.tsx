export function HeroArt() {
  // 기울어진 산 일러스트 카드
  return (
    <div className="[perspective:400px]">
      <svg
        viewBox="0 0 120 88"
        className="h-[88px] w-[112px] [transform:rotateY(-14deg)_rotateZ(2deg)] drop-shadow-[0_6px_10px_rgba(40,60,140,0.25)]"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f6fd8" />
            <stop offset="0.55" stopColor="#7e9ff0" />
            <stop offset="1" stopColor="#f2b8c9" />
          </linearGradient>
          <linearGradient id="peak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd0d8" />
            <stop offset="1" stopColor="#d986b0" />
          </linearGradient>
        </defs>
        <rect width="120" height="88" rx="3" fill="url(#sky)" />
        <path d="M0 62 30 40 45 48 70 18 92 40 120 30V88H0z" fill="#4a3f8f" />
        <path d="M70 18 92 40 80 36 72 44 62 32z" fill="url(#peak)" />
        <path d="M0 70 40 56 70 64 120 52V88H0z" fill="#2c2a6b" />
        <path d="M0 78 50 70 120 74V88H0z" fill="#f5f2ff" />
        <rect x="83" y="64" width="2.4" height="8" rx="1" fill="#1a1a2e" />
        <circle cx="84.2" cy="63" r="1.4" fill="#1a1a2e" />
      </svg>
    </div>
  );
}
