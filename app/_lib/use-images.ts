"use client";

import { useEffect, useRef, useState } from "react";

// 검색어 → 사진 URL (/api/images). 같은 검색어는 한 번만 요청한다.
export function useImages(queries: (string | undefined)[]) {
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const requested = useRef(new Set<string>());
  const key = [...new Set(queries.filter((q): q is string => !!q))].join("|");

  useEffect(() => {
    for (const q of key ? key.split("|") : []) {
      if (requested.current.has(q)) continue;
      requested.current.add(q);
      fetch(`/api/images?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : { url: null }))
        .then(({ url }) => setUrls((m) => ({ ...m, [q]: url ?? null })))
        .catch(() => setUrls((m) => ({ ...m, [q]: null })));
    }
  }, [key]);

  return urls;
}
