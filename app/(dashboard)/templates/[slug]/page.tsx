import { notFound } from "next/navigation";
import { getTemplateImages } from "@/app/_lib/template-images";
import { getTemplate, templates } from "@/app/_lib/templates";
import { TemplateEditor } from "./template-editor";

export function generateStaticParams() {
  return templates.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[slug]">) {
  const t = getTemplate((await params).slug);
  return { title: t ? `${t.name} | Gamma` : "Gamma" };
}

export default async function TemplatePage({ params }: PageProps<"/templates/[slug]">) {
  const template = getTemplate((await params).slug);
  if (!template) notFound();
  const images = await getTemplateImages(template);
  return <TemplateEditor template={template} images={images} />;
}
