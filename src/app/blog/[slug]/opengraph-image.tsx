import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";
import { getAllPosts, getPostBySlug } from "@/lib/blog/posts";

export const alt = "An article on the BVP Optica blog";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPostBySlug((await params).slug);
  if (!post) return renderOgImage({ art: "film", title: "Article not found" });
  return renderOgImage({ art: "film", title: post.title, note: `By ${post.author.name}`, photo: post.coverImage });
}
