import Image from "next/image";
import { getPostBySlug, getAllPosts } from "@/lib/blog/posts";
import { FileTextIcon } from "@/components/blog/Icons";
import BlogPostMDXContent from "@/components/blog/BlogPostMDXContent";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function EmbedSinglePostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink font-body text-paper">
        <div className="text-center">
          <FileTextIcon className="mx-auto mb-3 size-10 text-violet" />
          <p className="text-fog">Article not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink p-5 font-body text-mist sm:p-8">
      <a href="https://www.bvpoptica.com/blog" target="_blank" rel="noopener noreferrer" className="mb-6 inline-flex min-h-11 items-center gap-2 no-underline">
        <Image src="/glow_accent_logo.png" alt="" width={20} height={20} />
        <span className="font-mono text-[0.7rem] uppercase tracking-wider text-fog">BVP Optica journal</span>
      </a>

      {post.coverImage && (
        <div className="relative mb-6 aspect-[16/8] w-full overflow-hidden rounded-xl border border-white/10">
          <Image src={post.coverImage} alt="" fill sizes="100vw" className="object-cover" />
        </div>
      )}

      <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-violet">{post.category}</p>
      <h1 className="mb-4 font-display text-3xl leading-[1.02] font-bold tracking-tight text-paper break-words sm:text-5xl">{post.title}</h1>
      <p className="tnum mb-8 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider text-fog">
        <span>{post.author.name}</span>
        <span aria-hidden>/</span>
        <span>{post.readingTime} min read</span>
        <span aria-hidden>/</span>
        <time dateTime={post.publishedAt}>
          {new Date(post.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </time>
      </p>

      <article>
        <BlogPostMDXContent source={post.content} embed />
      </article>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <a
          href={`https://www.bvpoptica.com/blog/${post.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-violet/40 px-5 font-mono text-xs uppercase tracking-wider text-violet transition-colors hover:bg-violet hover:text-void"
        >
          Read on BVP Optica
        </a>
        <span className="font-mono text-[0.65rem] uppercase tracking-wider text-fog">bvpoptica.com</span>
      </div>
    </div>
  );
}
