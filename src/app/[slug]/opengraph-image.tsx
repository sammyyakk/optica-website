import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";
import { getLinkBySlug } from "@/lib/links/links";

export const alt = "A link shared by BVP Optica";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const link = await getLinkBySlug(slug);
  return renderOgImage({ art: "fibres", title: link?.label ?? "Link not found", description: link?.description });
}
