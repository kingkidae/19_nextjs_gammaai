import { getTemplateImages } from "@/app/_lib/template-images";
import { templates } from "@/app/_lib/templates";
import { TemplatesBrowser } from "./templates-browser";

export const metadata = { title: "템플릿 | Gamma" };

export default async function TemplatesPage() {
  const images = await Promise.all(templates.map(getTemplateImages));
  const imagesBySlug = Object.fromEntries(templates.map((t, i) => [t.slug, images[i]]));
  return <TemplatesBrowser imagesBySlug={imagesBySlug} />;
}
