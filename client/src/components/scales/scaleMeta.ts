import { SCALE_ORDER, SCALE_MEDIA, scaleSlug } from "./scaleMedia";

/** Display names and order, used by the completion dialog and the home page. */
export const SCALE_META = [
  { slug: "c-major", label: "C major" },
  { slug: "g-major", label: "G major" },
  { slug: "d-major", label: "D major" },
  { slug: "a-major", label: "A major" },
  { slug: "e-major", label: "E major" },
  { slug: "b-major", label: "B major" },
  { slug: "fsharp-major", label: "F♯ major" },
  { slug: "f-major", label: "F major" },
  { slug: "bb-major", label: "B♭ major" },
  { slug: "eb-major", label: "E♭ major" },
  { slug: "ab-major", label: "A♭ major" },
  { slug: "db-major", label: "D♭ major" },
] as const;

export type ScaleSlug = (typeof SCALE_ORDER)[number];

/** The scale that follows this one, wrapping from D♭ back to C. */
export function nextScale(slug: string) {
  const index = SCALE_META.findIndex(item => item.slug === slug);
  const found = SCALE_META[(index + 1) % SCALE_META.length];
  return { slug: found.slug, label: found.label };
}

export function scaleOf(slug: string) {
  return SCALE_META.find(item => item.slug === slug) ?? SCALE_META[0];
}

export { SCALE_MEDIA, scaleSlug };
