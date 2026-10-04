import en from "@/locales/en.json";
import { PostView } from "./post-view";

export function generateStaticParams() {
  return Object.keys(en.posts).map((slug) => ({ slug }));
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PostView slug={slug} />;
}