"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { toLinkItem } from "@/lib/links/links";
import { LinkInput, LinkRecord } from "@/lib/links/types";
import LinkForm from "./LinkForm";
import LinkCard from "@/components/links/LinkCard";

interface AdminClientProps {
  initialLinks: LinkRecord[];
}

export default function AdminClient({ initialLinks }: AdminClientProps) {
  const router = useRouter();
  const [links, setLinks] = useState<LinkRecord[]>(initialLinks);
  const [editing, setEditing] = useState<LinkRecord | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LinkRecord | null>(null);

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
    <div className="min-h-screen bg-void px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow text-violet">Admin</p>
          <h1 className="font-display text-3xl font-semibold text-paper">Manage links</h1>
          <p className="text-sm text-fog">Changes go live on /links immediately.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing("new")}
            className="flex min-h-11 items-center gap-2 rounded-full bg-violet px-5 text-sm font-semibold text-void transition-colors hover:bg-paper"
          >
            <Plus className="h-4 w-4" /> Add Link
          </button>
          <button
            onClick={handleLogout}
            className="min-h-11 rounded-full border border-white/10 px-5 text-sm text-mist hover:border-violet/50 hover:text-paper"
          >
            Log out
          </button>
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Editable list */}
        <div className="flex flex-col gap-3">
          {links.length === 0 && (
            <p className="text-sm text-fog">No links yet — add one to get started.</p>
          )}
          {links.map((link, index) => (
            <div
              key={link.id}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-ink/70 p-2 sm:p-3"
            >
              <div className="flex flex-col sm:gap-1">
                <button
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0}
                  className="flex size-11 items-center justify-center text-fog hover:text-paper disabled:opacity-20 sm:size-6"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleMove(index, 1)}
                  disabled={index === links.length - 1}
                  className="flex size-11 items-center justify-center text-fog hover:text-paper disabled:opacity-20 sm:size-6"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-paper">{link.label}</p>
                <p className="truncate text-xs text-fog">
                  /{link.slug} → {link.url}
                </p>
              </div>

              <button
                onClick={() => handleToggle(link, "featured")}
                title="Toggle featured"
                aria-label="Toggle featured"
                aria-pressed={link.featured}
                className={"flex size-11 items-center justify-center " + (link.featured ? "text-violet" : "text-fog hover:text-paper")}
              >
                <Star className="h-4 w-4" fill={link.featured ? "currentColor" : "none"} />
              </button>
              <button
                onClick={() => handleToggle(link, "hidden")}
                title="Toggle hidden"
                aria-label="Toggle hidden"
                aria-pressed={link.hidden}
                className={"flex size-11 items-center justify-center " + (link.hidden ? "text-red-400" : "text-fog hover:text-paper")}
              >
                {link.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button onClick={() => setEditing(link)} aria-label="Edit link" className="flex size-11 items-center justify-center text-fog hover:text-paper">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => setPendingDelete(link)} aria-label="Delete link" className="flex size-11 items-center justify-center text-fog hover:text-red-400">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Live preview of /links */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-fog">
            Live preview — /links
          </p>
          <div className="rounded-2xl border border-white/10 bg-ink-deep p-4">
            <div className="flex flex-col gap-3">
              {previewLinks.map((link, index) => (
                <LinkCard key={link.slug} link={link} index={index} />
              ))}
              {previewLinks.length === 0 && (
                <p className="text-sm text-fog">Nothing to show — every link is hidden.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add/edit dialog */}
      <Dialog.Root open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-void/80" />
          <Dialog.Content className="fixed left-1/2 top-1/2 max-h-[90dvh] w-[min(90vw,440px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/10 bg-ink p-6">
            <div className="mb-4 flex items-center justify-between">
              <Dialog.Title className="font-display text-lg font-semibold text-paper">
                {editing === "new" ? "Add link" : "Edit link"}
              </Dialog.Title>
              <Dialog.Close aria-label="Close" className="flex size-11 items-center justify-center text-fog hover:text-paper">
                <X className="h-5 w-5" />
              </Dialog.Close>
            </div>
            {editing && (
              <LinkForm
                initial={editing === "new" ? undefined : editing}
                onSubmit={handleSave}
                onCancel={() => setEditing(null)}
              />
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Delete confirm */}
      <Dialog.Root open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-void/80" />
          <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(90vw,380px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-ink p-6">
            <Dialog.Title className="font-display text-lg font-semibold text-paper">Delete link?</Dialog.Title>
            <p className="mt-2 text-sm text-fog">
              This removes <span className="text-paper">{pendingDelete?.label}</span> and its short link
              (/{pendingDelete?.slug}). This can&apos;t be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setPendingDelete(null)}
                className="min-h-11 rounded-full px-5 text-sm text-mist hover:text-paper"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="min-h-11 rounded-full bg-red-500 px-5 text-sm font-semibold text-paper hover:bg-red-400"
              >
                Delete
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
