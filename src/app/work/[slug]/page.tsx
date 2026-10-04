import en from "@/locales/en.json";
import { CaseStudyView } from "./case-study-view";

export function generateStaticParams() {
  return Object.keys(en.cases).map((slug) => ({ slug }));
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CaseStudyView slug={slug} />;
}