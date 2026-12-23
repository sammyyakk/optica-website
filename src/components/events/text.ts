/** Hand-break a title into short lines so display type can be set large on any screen. */
export function breakLines(s: string, max: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of s.replace(/&amp;/g, "&").split(/\s+/).filter(Boolean)) {
    if (cur && (cur + " " + w).length > max) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

/** Display size class and line length that suit a title of this length. */
export function titleSetting(s: string): { cls: "d1" | "d2" | "d3"; max: number } {
  if (s.length <= 22) return { cls: "d1", max: 11 };
  if (s.length <= 46) return { cls: "d2", max: 15 };
  return { cls: "d3", max: 24 };
}

export const todayISO = () => new Date().toISOString().slice(0, 10);
