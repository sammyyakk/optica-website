"use client";

import { FormEvent, useState } from "react";
import { ICON_KEYS } from "@/lib/links/icons";
import { LinkInput, LinkRecord } from "@/lib/links/types";

interface LinkFormProps {
  initial?: LinkRecord;
  onSubmit: (input: LinkInput) => Promise<string | void>;
  onCancel: () => void;
}

export default function LinkForm({ initial, onSubmit, onCancel }: LinkFormProps) {
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [label, setLabel] = useState(initial?.label ?? "");
  const [url, setUrl] = useState(initial?.url ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [hidden, setHidden] = useState(initial?.hidden ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const result = await onSubmit({
      slug: slug.trim(),
      label: label.trim(),
      url: url.trim(),
      description: description.trim() || null,
      icon: icon || null,
      featured,
      hidden,
    });

    setSaving(false);
    if (result) setError(result);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm text-mist">
        Slug
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="e.g. instagram"
          required
          className="rounded-xl border border-white/10 bg-ink-deep px-3 min-h-11 py-2 text-paper placeholder:text-fog focus:border-violet focus:outline-none"
        />
        <span className="text-xs text-fog">bvpoptica.com/{slug || "…"}</span>
      </label>

      <label className="flex flex-col gap-1 text-sm text-mist">
        Label
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Card title"
          required
          className="rounded-xl border border-white/10 bg-ink-deep px-3 min-h-11 py-2 text-paper placeholder:text-fog focus:border-violet focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-mist">
        URL
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          required
          className="rounded-xl border border-white/10 bg-ink-deep px-3 min-h-11 py-2 text-paper placeholder:text-fog focus:border-violet focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-mist">
        Description
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional subtext"
          className="rounded-xl border border-white/10 bg-ink-deep px-3 min-h-11 py-2 text-paper placeholder:text-fog focus:border-violet focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-mist">
        Icon
        <select
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="rounded-xl border border-white/10 bg-ink-deep px-3 min-h-11 py-2 text-paper focus:border-violet focus:outline-none"
        >
          <option value="">None</option>
          {ICON_KEYS.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-sm text-mist">
          <input type="checkbox" className="size-5 accent-violet" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Featured (pinned to top)
        </label>
        <label className="flex items-center gap-2 text-sm text-mist">
          <input type="checkbox" className="size-5 accent-violet" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
          Hidden (short link only)
        </label>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="mt-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-full px-5 text-sm text-mist hover:text-paper"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-full bg-violet px-5 text-sm font-semibold text-void transition-colors hover:bg-paper disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
