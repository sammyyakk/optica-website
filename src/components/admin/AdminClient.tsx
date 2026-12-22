"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toLinkItem } from "@/lib/links/links";
import { LinkInput, LinkRecord } from "@/lib/links/types";
import LinkForm from "./LinkForm";
import LinkCard from "@/components/links/LinkCard";
import { Button } from "@/components/ui/Button";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import AdminBackdrop from "./AdminBackdrop";
import s from "./admin.module.css";

interface AdminClientProps {
  initialLinks: LinkRecord[];
}

export default function AdminClient({ initialLinks }: AdminClientProps) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<LinkRecord[]>(initialLinks);
  const [editing, setEditing] = useState<LinkRecord | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LinkRecord | null>(null);

  // rows settle in once on load; later edits update in place
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.from("[data-row]", { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.04, clearProps: "transform,opacity,visibility" });
        gsap.from("[data-head]", { y: 12, autoAlpha: 0, duration: 1, clearProps: "transform,opacity,visibility" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const previewLinks = useMemo(
    () =>
      links
        .filter((l) => !l.hidden)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
        .map(toLinkItem),
    [links]
  );

  async function refresh() {
    const res = await fetch("/api/admin/links");
    const body = await res.json();
    setLinks(body.links);
  }

  async function handleSave(input: LinkInput): Promise<string | void> {
    const isNew = editing === "new";
    const res = await fetch(isNew ? "/api/admin/links" : `/api/admin/links/${(editing as LinkRecord).id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return body.error ?? "Something went wrong";
    }

    setEditing(null);
    await refresh();
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await fetch(`/api/admin/links/${pendingDelete.id}`, { method: "DELETE" });
    setPendingDelete(null);
    await refresh();
  }

  async function handleToggle(link: LinkRecord, field: "featured" | "hidden") {
    await fetch(`/api/admin/links/${link.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...link, [field]: !link[field] }),
    });
    await refresh();
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;

    const reordered = [...links];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    setLinks(reordered);

    await fetch("/api/admin/links/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((l) => l.id) }),
    });
    await refresh();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div ref={root} className={`${s.shell} px-4 py-8 sm:px-8`}>
      <AdminBackdrop />
      <div data-head className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="d3 metal lit">Manage links</h1>
          <p className="mt-2 text-mist">Changes go live on /links immediately.</p>
        </div>
        <div className="flex gap-2.5">
          <Button type="button" onClick={() => setEditing("new")} className="!min-h-11 !px-5 !text-sm">
            <Plus className="size-4" aria-hidden /> Add Link
          </Button>
          <Button type="button" tone="line" onClick={handleLogout} className="!min-h-11 !px-5 !text-sm">
            Log out
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Editable list */}
        <div className="flex flex-col gap-3">
          {links.length === 0 && <p className="text-mist">No links yet. Add one to get started.</p>}
          {links.map((link, index) => (
            <div
              key={link.id}
              data-row
              className={`${s.row} ${link.hidden ? s.muted : ""} plate lit grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 [--pad:0.5rem] p-(--pad) sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:[--pad:0.625rem]`}
            >
              <div className="flex flex-col">
                <button
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0}
                  className={`${s.iconbtn} sm:!size-8`}
                  aria-label="Move up"
                >
                  <ArrowUp className="size-4" />
                </button>
                <button
                  onClick={() => handleMove(index, 1)}
                  disabled={index === links.length - 1}
                  className={`${s.iconbtn} sm:!size-8`}
                  aria-label="Move down"
                >
                  <ArrowDown className="size-4" />
                </button>
              </div>

              <div className="min-w-0 px-1">
                <p className="d4 truncate text-paper">{link.label}</p>
                <p className="mt-1 truncate text-sm text-mist">
                  /{link.slug} → {link.url}
                </p>
              </div>

              <div className="col-span-2 flex justify-end sm:col-span-1">
                <button
                  onClick={() => handleToggle(link, "featured")}
                  title="Toggle featured"
                  aria-label="Toggle featured"
                  aria-pressed={link.featured}
                  className={`${s.iconbtn} ${link.featured ? s.on : ""}`}
                >
                  <Star className="size-4" fill={link.featured ? "currentColor" : "none"} />
                </button>
                <button
                  onClick={() => handleToggle(link, "hidden")}
                  title="Toggle hidden"
                  aria-label="Toggle hidden"
                  aria-pressed={link.hidden}
                  className={`${s.iconbtn} ${link.hidden ? s.off : ""}`}
                >
                  {link.hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
                <button onClick={() => setEditing(link)} aria-label="Edit link" className={s.iconbtn}>
                  <Pencil className="size-4" />
                </button>
                <button onClick={() => setPendingDelete(link)} aria-label="Delete link" className={`${s.iconbtn} ${s.danger}`}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Live preview of /links */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 text-sm text-mist">Live preview of /links</p>
          <div className="plate p-4 [&_.plate]:[--plate-r:12px] md:[&_.plate]:[--plate-r:15px]">
            <div className="flex flex-col gap-3">
              {previewLinks.map((link, index) => (
                <LinkCard key={link.slug} link={link} index={index} count={7} />
              ))}
              {previewLinks.length === 0 && <p className="text-mist">Nothing to show. Every link is hidden.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Add/edit dialog */}
      <Dialog.Root open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className={s.overlay} />
          <Dialog.Content aria-describedby={undefined} className={`${s.dialog} plate lit bg-ink max-h-[90dvh] w-[min(90vw,460px)] [--pad:1.5rem] p-(--pad)`}>
            <div className="mb-5 flex items-center justify-between">
              <Dialog.Title className="d4 text-paper">{editing === "new" ? "Add link" : "Edit link"}</Dialog.Title>
              <Dialog.Close aria-label="Close" className={s.iconbtn}>
                <X className="size-5" />
              </Dialog.Close>
            </div>
            {editing && <LinkForm initial={editing === "new" ? undefined : editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Delete confirm */}
      <Dialog.Root open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className={s.overlay} />
          <Dialog.Content aria-describedby={undefined} className={`${s.dialog} plate lit bg-ink w-[min(90vw,400px)] p-6`}>
            <Dialog.Title className="d4 text-paper">Delete link?</Dialog.Title>
            <p className="mt-3 text-mist">
              This removes <span className="text-paper">{pendingDelete?.label}</span> and its short link (/{pendingDelete?.slug}). This can&apos;t be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button type="button" tone="line" onClick={() => setPendingDelete(null)} className="!min-h-11 !px-5 !text-sm">
                Cancel
              </Button>
              <Button type="button" tone="violet" onClick={handleDelete} className="!min-h-11 !px-5 !text-sm !bg-pink !text-paper hover:!bg-pink-soft hover:!text-ink">
                Delete
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
