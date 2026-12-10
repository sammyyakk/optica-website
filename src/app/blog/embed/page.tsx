import Image from "next/image";
import { getAllPosts } from "@/lib/blog/posts";

const SITE = "https://www.bvpoptica.com";

export default function BlogEmbedPage() {
  const posts = getAllPosts().slice(0, 6);
  const [lead, ...rest] = posts;

  return (
    <div className="min-h-screen bg-ink p-4 font-body text-paper sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Image src="/glow_accent_logo.png" alt="" width={28} height={28} />
          <h1 className="font-display text-lg font-bold tracking-tight">BVP Optica journal</h1>
        </div>
        <a
          href={`${SITE}/blog`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-violet/40 px-4 font-mono text-xs uppercase tracking-wider text-violet transition-colors hover:bg-violet hover:text-void"
        >
          All articles
        </a>
      </div>

      {lead && (
        <a href={`${SITE}/blog/${lead.slug}`} target="_blank" rel="noopener noreferrer" className="group mb-2 block border-t border-white/10 py-5 no-underline">
          {lead.coverImage && (
            <div className="relative mb-4 aspect-[16/8] overflow-hidden rounded-xl border border-white/10">
              <Image src={lead.coverImage} alt="" fill sizes="(min-width:640px) 60vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
          )}
          <p className="mb-2 font-mono text-[0.7rem] uppercase tracking-wider text-violet">{lead.category}</p>
          <h2 className="mb-2 font-display text-2xl font-bold leading-tight tracking-tight transition-colors group-hover:text-violet sm:text-3xl">{lead.title}</h2>
          <p className="line-clamp-2 max-w-[60ch] text-sm text-mist">{lead.excerpt}</p>
        </a>
      )}

      <ul>
        {rest.map((post) => (
          <li key={post.slug} className="border-t border-white/10">
            <a href={`${SITE}/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="group flex min-h-11 items-baseline justify-between gap-4 py-4 no-underline">
              <span className="min-w-0">
                <span className="block font-mono text-[0.65rem] uppercase tracking-wider text-violet">{post.category}</span>
                <span className="block font-display text-base font-semibold leading-snug transition-colors group-hover:text-violet sm:text-lg">{post.title}</span>
              </span>
              <span className="tnum shrink-0 font-mono text-[0.65rem] uppercase tracking-wider text-fog">
                {new Date(post.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-center">
        <a href={SITE} target="_blank" rel="noopener noreferrer" className="font-mono text-[0.65rem] uppercase tracking-wider text-fog">
          bvpoptica.com
        </a>
      </p>
    </div>
  );
}
