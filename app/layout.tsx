import type { Metadata } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";
import { Icon } from "./_components/icons";

const notoKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
});

const notoSerifKr = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Gamma",
  description: "AI로 프레젠테이션, 문서, 웹 페이지를 만드세요",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoKr.variable} ${notoSerifKr.variable} h-full antialiased`}>
      <body className="h-full">
        {children}
        <button aria-label="도움말" className="fixed bottom-4 right-4 grid size-8 place-items-center rounded-full border border-[#e3e6ee] bg-white text-[#1d2547] shadow-sm">
          <Icon name="help" size={16} />
        </button>
      </body>
    </html>
  );
}
