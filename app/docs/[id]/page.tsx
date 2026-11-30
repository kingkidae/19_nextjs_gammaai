import { Suspense } from "react";
import { DocEditor } from "./doc-editor";

export const metadata = { title: "문서 | Gamma" };

// 문서는 브라우저(localStorage)에 있으므로 서버는 id만 넘긴다. params는 요청 시점 값이라 Suspense 안에서 읽는다.
async function DocLoader({ params }: { params: PageProps<"/docs/[id]">["params"] }) {
  const { id } = await params;
  return <DocEditor id={id} />;
}

export default function DocPage({ params }: PageProps<"/docs/[id]">) {
  return (
    <Suspense fallback={<div className="h-screen bg-white" />}>
      <DocLoader params={params} />
    </Suspense>
  );
}
