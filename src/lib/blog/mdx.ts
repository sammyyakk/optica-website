import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

// ============================================================
// MDX Configuration — shared across server components
// ============================================================

export const mdxOptions = {
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    rehypeSlug,
    [
      rehypeAutolinkHeadings,
      {
        behavior: "wrap" as const,
        properties: {
          className: ["heading-anchor"],
        },
      },
    ],
  ],
};

// Extract headings from raw markdown for Table of Contents
// Works with both .md and .mdx content
export function extractHeadings(
  rawContent: string,
): { id: string; text: string; level: number }[] {
  const headings: { id: string; text: string; level: number }[] = [];
  const lines = rawContent.split("\n");
  const used = new Map<string, number>();
  let fence = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const match = fence ? null : line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].replace(/[*_`~\[\]]/g, "").trim();
      // has to come out the same as rehype-slug, which names the headings on the page
      const slug = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-");
      const n = used.get(slug) ?? 0;
      used.set(slug, n + 1);
      if (level === 2 || level === 3) headings.push({ id: n ? `${slug}-${n}` : slug, text, level });
    }
  }

  return headings;
}
