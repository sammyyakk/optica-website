import Image from "next/image";
import { getPostBySlug, getAllPosts } from "@/lib/blog/posts";
import { FileTextIcon } from "@/components/blog/Icons";
import BlogPostMDXContent from "@/components/blog/BlogPostMDXContent";
import EmbedShell from "@/components/blog/EmbedShell";
import { ButtonLink } from "@/components/ui/Button";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function EmbedSinglePostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-deep font-body text-paper">
        <div className="plate lit px-10 py-12 text-center">
          <FileTextIcon className="mx-auto mb-3 size-10 text-violet-soft" />
          <p className="text-mist">Article not found</p>
        </div>
      </div>
    );
  }

  return (
    <EmbedShell className="relative min-h-screen overflow-hidden bg-ink-deep p-5 font-body text-mist sm:p-8">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(111_86_214/0.4),transparent_70%)]" />
      <div className="relative mx-auto max-w-[44rem]">
        <a data-fx href="https://www.bvpoptica.com/blog" target="_blank" rel="noopener noreferrer" className="mb-6 inline-flex min-h-11 items-center gap-2 no-underline">
          <Image src="/glow_accent_logo.png" alt="" width={20} height={20} />
          <span className="text-[0.95rem] text-fog transition-colors hover:text-paper">BVP Optica journal</span>
        </a>

        {post.coverImage && (
          <div data-fx className="plate lit mb-7 [--pad:0.375rem] p-(--pad)">
            <div className="relative aspect-[16/8] fit w-full overflow-hidden">
              <Image src={post.coverImage} alt="" fill sizes="100vw" className="object-cover" />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_2_26/0.55),transparent_45%)]" />
            </div>
          </div>
        )}

        <p data-fx className="mb-3 font-medium text-violet-soft">{post.category}</p>
        <h1 data-fx className="metal lit mb-4 font-display text-[clamp(2rem,1.4rem+3vw,3.4rem)] leading-[1.03] font-[560] tracking-[-0.032em] break-words text-balance [font-stretch:108%]">{post.title}</h1>
        <p data-fx className="tnum mb-10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.95rem] text-fog">
          <span>{post.author.name}</span>
          <span aria-hidden className="size-[3px] rotate-45 bg-fog" />
          <span>{post.readingTime} min read</span>
          <span aria-hidden className="size-[3px] rotate-45 bg-fog" />
          <time dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" })}
          </time>
        </p>

        <article data-fx>
          <BlogPostMDXContent source={post.content} embed />
        </article>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <ButtonLink href={`https://www.bvpoptica.com/blog/${post.slug}`} tone="light">
            Read on BVP Optica
          </ButtonLink>
          <span className="text-[0.92rem] text-fog">bvpoptica.com</span>
        </div>
      </div>
    </EmbedShell>
  );
}
