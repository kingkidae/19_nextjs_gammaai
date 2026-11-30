import { IconRail } from "@/app/_components/icon-rail";
import { PromoBanner } from "@/app/_components/promo-banner";

// 홈/미디어/템플릿 공통 셸. /agents 같은 전체 화면 페이지는 이 그룹 밖에 둔다.
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex h-screen flex-col">
      <PromoBanner />
      <div className="flex min-h-0 flex-1">
        <IconRail />
        {children}
      </div>
    </div>
  );
}
