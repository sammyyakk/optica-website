import Image from "next/image";
import { getAllPosts } from "@/lib/blog/posts";
import { ButtonLink } from "@/components/ui/Button";
import EmbedShell from "@/components/blog/EmbedShell";

const SITE = "https://www.bvpoptica.com";

export default function BlogEmbedPage() {
  const posts = getAllPosts().slice(0, 6);
  const [lead, ...rest] = posts;

  return (
    <EmbedShell className="relative min-h-screen overflow-hidden bg-ink-deep p-4 font-body text-paper sm:p-6">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(111_86_214/0.45),transparent_70%)]" />
      <div data-fx className="relative mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Image src="/glow_accent_logo.png" alt="" width={28} height={28} />
          <h1 className="metal lit font-display text-xl font-semibold tracking-tight">BVP Optica journal</h1>
        </div>
        <ButtonLink href={`${SITE}/blog`} tone="line" className="!min-h-11 !px-4">
          All articles
        </ButtonLink>
      </div>

      {lead && (
        <a data-fx href={`${SITE}/blog/${lead.slug}`} target="_blank" rel="noopener noreferrer" className="plate lit group relative mb-3 block [--pad:0.5rem] p-(--pad) no-underline">
          {lead.coverImage && (
            <div className="relative fit aspect-[16/8] overflow-hidden">
              <Image src={lead.coverImage} alt="" fill sizes="(min-width:640px) 60vw, 100vw" className="object-cover transition-[scale] duration-[900ms] ease-(--ease-out-expo) group-hover:scale-[1.05]" />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_2_26/0.6),transparent_50%)]" />
            </div>
          )}
          <div className="px-3 pt-4 pb-3">
            <p className="mb-2 text-[0.95rem] font-medium text-violet-soft">{lead.category}</p>
            <h2 className="mb-2 font-display text-[clamp(1.5rem,1.1rem+1.6vw,2.2rem)] leading-[1.06] font-[560] tracking-[-0.025em] text-balance transition-colors duration-300 group-hover:text-violet-soft">{lead.title}</h2>
            <p className="line-clamp-2 max-w-[60ch] text-[0.97rem] text-mist">{lead.excerpt}</p>
          </div>
        </a>
      )}

      <ul className="relative space-y-2">
        {rest.map((post) => (
          <li key={post.slug} data-fx>
            <a href={`${SITE}/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="plate lit group flex min-h-14 items-center justify-between gap-4 px-5 py-4 no-underline transition-[translate] duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5">
              <span className="min-w-0">
                <span className="block text-[0.9rem] text-violet-soft">{post.category}</span>
                <span className="block font-display text-base leading-snug font-semibold transition-colors duration-300 group-hover:text-violet-soft sm:text-lg">{post.title}</span>
              </span>
              <span className="tnum shrink-0 text-[0.9rem] text-fog">
                {new Date(post.publishedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p data-fx className="relative mt-6 text-center">
        <a href={SITE} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-[0.92rem] text-fog transition-colors hover:text-paper">
          bvpoptica.com
        </a>
      </p>
    </EmbedShell>
  );
}
