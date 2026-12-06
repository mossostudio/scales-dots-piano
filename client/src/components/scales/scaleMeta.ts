import { SCALE_ORDER, SCALE_MEDIA, scaleSlug } from "./scaleMedia";

export type ScaleCategory = "major" | "harmonic-minor" | "melodic-minor";

export const SCALE_CATEGORIES = [
  { id: "major", label: "Major", heading: "Major Scales", dot: "#5BB8D4" },
  { id: "harmonic-minor", label: "Harmonic Minor", heading: "Harmonic Minor Scales", dot: "#5DB87A" },
  { id: "melodic-minor", label: "Melodic Minor", heading: "Melodic Minor Scales", dot: "#E8527A" },
] as const;

export type ScaleMetaItem = {
  slug: (typeof SCALE_ORDER)[number];
  label: string;
  keyName: string;
  quality: string;
  category: ScaleCategory;
  signature: string;
  dot: string;
};

/** Display names, categories, key signatures and dot colours for all 36 scales. */
export const SCALE_META: readonly ScaleMetaItem[] = [
  // 12 Major Scales
  { slug: "c-major", label: "C major", keyName: "C", quality: "major", category: "major", signature: "No sharps or flats", dot: "#5BB8D4" },
  { slug: "g-major", label: "G major", keyName: "G", quality: "major", category: "major", signature: "1 sharp", dot: "#5DB87A" },
  { slug: "d-major", label: "D major", keyName: "D", quality: "major", category: "major", signature: "2 sharps", dot: "#F5C842" },
  { slug: "a-major", label: "A major", keyName: "A", quality: "major", category: "major", signature: "3 sharps", dot: "#E8527A" },
  { slug: "e-major", label: "E major", keyName: "E", quality: "major", category: "major", signature: "4 sharps", dot: "#5BB8D4" },
  { slug: "b-major", label: "B major", keyName: "B", quality: "major", category: "major", signature: "5 sharps", dot: "#5DB87A" },
  { slug: "fsharp-major", label: "F♯ major", keyName: "F♯", quality: "major", category: "major", signature: "6 sharps", dot: "#F5C842" },
  { slug: "f-major", label: "F major", keyName: "F", quality: "major", category: "major", signature: "1 flat", dot: "#E8527A" },
  { slug: "bb-major", label: "B♭ major", keyName: "B♭", quality: "major", category: "major", signature: "2 flats", dot: "#5BB8D4" },
  { slug: "eb-major", label: "E♭ major", keyName: "E♭", quality: "major", category: "major", signature: "3 flats", dot: "#5DB87A" },
  { slug: "ab-major", label: "A♭ major", keyName: "A♭", quality: "major", category: "major", signature: "4 flats", dot: "#F5C842" },
  { slug: "db-major", label: "D♭ major", keyName: "D♭", quality: "major", category: "major", signature: "5 flats", dot: "#E8527A" },

  // 12 Harmonic Minor Scales (relative-key order from the book)
  { slug: "a-harmonic-minor", label: "A harmonic minor", keyName: "A", quality: "harmonic minor", category: "harmonic-minor", signature: "No sharps or flats", dot: "#5BB8D4" },
  { slug: "e-harmonic-minor", label: "E harmonic minor", keyName: "E", quality: "harmonic minor", category: "harmonic-minor", signature: "1 sharp", dot: "#5DB87A" },
  { slug: "b-harmonic-minor", label: "B harmonic minor", keyName: "B", quality: "harmonic minor", category: "harmonic-minor", signature: "2 sharps", dot: "#F5C842" },
  { slug: "fsharp-harmonic-minor", label: "F♯ harmonic minor", keyName: "F♯", quality: "harmonic minor", category: "harmonic-minor", signature: "3 sharps", dot: "#E8527A" },
  { slug: "csharp-harmonic-minor", label: "C♯ harmonic minor", keyName: "C♯", quality: "harmonic minor", category: "harmonic-minor", signature: "4 sharps", dot: "#5BB8D4" },
  { slug: "gsharp-harmonic-minor", label: "G♯ harmonic minor", keyName: "G♯", quality: "harmonic minor", category: "harmonic-minor", signature: "5 sharps", dot: "#5DB87A" },
  { slug: "eb-harmonic-minor", label: "E♭ harmonic minor", keyName: "E♭", quality: "harmonic minor", category: "harmonic-minor", signature: "6 flats", dot: "#F5C842" },
  { slug: "d-harmonic-minor", label: "D harmonic minor", keyName: "D", quality: "harmonic minor", category: "harmonic-minor", signature: "1 flat", dot: "#E8527A" },
  { slug: "g-harmonic-minor", label: "G harmonic minor", keyName: "G", quality: "harmonic minor", category: "harmonic-minor", signature: "2 flats", dot: "#5BB8D4" },
  { slug: "c-harmonic-minor", label: "C harmonic minor", keyName: "C", quality: "harmonic minor", category: "harmonic-minor", signature: "3 flats", dot: "#5DB87A" },
  { slug: "f-harmonic-minor", label: "F harmonic minor", keyName: "F", quality: "harmonic minor", category: "harmonic-minor", signature: "4 flats", dot: "#F5C842" },
  { slug: "bb-harmonic-minor", label: "B♭ harmonic minor", keyName: "B♭", quality: "harmonic minor", category: "harmonic-minor", signature: "5 flats", dot: "#E8527A" },

  // 12 Melodic Minor Scales (relative-key order from the book)
  { slug: "a-melodic-minor", label: "A melodic minor", keyName: "A", quality: "melodic minor", category: "melodic-minor", signature: "No sharps or flats", dot: "#5BB8D4" },
  { slug: "e-melodic-minor", label: "E melodic minor", keyName: "E", quality: "melodic minor", category: "melodic-minor", signature: "1 sharp", dot: "#5DB87A" },
  { slug: "b-melodic-minor", label: "B melodic minor", keyName: "B", quality: "melodic minor", category: "melodic-minor", signature: "2 sharps", dot: "#F5C842" },
  { slug: "fsharp-melodic-minor", label: "F♯ melodic minor", keyName: "F♯", quality: "melodic minor", category: "melodic-minor", signature: "3 sharps", dot: "#E8527A" },
  { slug: "csharp-melodic-minor", label: "C♯ melodic minor", keyName: "C♯", quality: "melodic minor", category: "melodic-minor", signature: "4 sharps", dot: "#5BB8D4" },
  { slug: "gsharp-melodic-minor", label: "G♯ melodic minor", keyName: "G♯", quality: "melodic minor", category: "melodic-minor", signature: "5 sharps", dot: "#5DB87A" },
  { slug: "eb-melodic-minor", label: "E♭ melodic minor", keyName: "E♭", quality: "melodic minor", category: "melodic-minor", signature: "6 flats", dot: "#F5C842" },
  { slug: "d-melodic-minor", label: "D melodic minor", keyName: "D", quality: "melodic minor", category: "melodic-minor", signature: "1 flat", dot: "#E8527A" },
  { slug: "g-melodic-minor", label: "G melodic minor", keyName: "G", quality: "melodic minor", category: "melodic-minor", signature: "2 flats", dot: "#5BB8D4" },
  { slug: "c-melodic-minor", label: "C melodic minor", keyName: "C", quality: "melodic minor", category: "melodic-minor", signature: "3 flats", dot: "#5DB87A" },
  { slug: "f-melodic-minor", label: "F melodic minor", keyName: "F", quality: "melodic minor", category: "melodic-minor", signature: "4 flats", dot: "#F5C842" },
  { slug: "bb-melodic-minor", label: "B♭ melodic minor", keyName: "B♭", quality: "melodic minor", category: "melodic-minor", signature: "5 flats", dot: "#E8527A" },
];

export type ScaleSlug = (typeof SCALE_ORDER)[number];

export function scalesInCategory(category: ScaleCategory): ScaleMetaItem[] {
  return SCALE_META.filter(item => item.category === category);
}

/** The next scale within the same category, wrapping around the 12 scales in that group. */
export function nextScale(slug: string) {
  const current = scaleOf(slug);
  const group = scalesInCategory(current.category);
  const index = group.findIndex(item => item.slug === current.slug);
  const found = group[(index + 1) % group.length];
  return { slug: found.slug, label: found.label };
}

export function scaleOf(slug: string): ScaleMetaItem {
  return SCALE_META.find(item => item.slug === slug) ?? SCALE_META[0];
}

export { SCALE_MEDIA, scaleSlug };
