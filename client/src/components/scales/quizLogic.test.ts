import { describe, it, expect, beforeEach, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { cycleKey, incorrectNotes, previousPath, questionPath, shuffleOptions, wrongNotesToClear, type ScaleNote } from "./quizLogic";
import {
  completedScales, emptyRun, isCompleted, markCompleted, readRun, recordAttempts, recordQuestion,
  resetCompleted, resetRun, writeRun,
} from "./progress";
import { FINGERING_DATA, ILLUSTRATION_DATA, SCALE_ROWS, SCORE_DATA } from "./scaleData";
import { IMAGE_SIZE } from "./imageAspect";
import { SCALE_MEDIA, SCALE_PITCH } from "./scaleMedia";
import { SCALE_META, nextScale, scalesInCategory } from "./scaleMeta";
import { FINGERING_NOTES, ILLUSTRATION_NOTES } from "./explanations";
import { FINGERING_NOTES_ZH, ILLUSTRATION_NOTES_ZH } from "./explanationsZh";
import { formatCategoryLabel, formatReleaseDate, formatScaleName, formatSignature } from "./i18n";

const scales: [string, string, number, string, string][] = [
  // 12 Major Scales
  ["C major", "c-major", 8, "12312345", "54321321"],
  ["G major", "g-major", 8, "12312345", "54321321"],
  ["D major", "d-major", 8, "12312345", "54321321"],
  ["A major", "a-major", 8, "12312345", "54321321"],
  ["E major", "e-major", 8, "12312345", "54321321"],
  ["B major", "b-major", 8, "12312345", "43214321"],
  ["F# major", "fsharp-major", 8, "23412312", "43213212"],
  ["F major", "f-major", 8, "12341234", "54321321"],
  ["Bb major", "bb-major", 8, "21231234", "32143213"],
  ["Eb major", "eb-major", 8, "31234123", "32143213"],
  ["Ab major", "ab-major", 8, "34123123", "32143213"],
  ["Db major", "db-major", 8, "23123412", "32143212"],
  // 12 Harmonic Minor Scales
  ["A harmonic minor", "a-harmonic-minor", 8, "12312345", "54321321"],
  ["E harmonic minor", "e-harmonic-minor", 8, "12312345", "54321321"],
  ["B harmonic minor", "b-harmonic-minor", 8, "12312345", "43214321"],
  ["F# harmonic minor", "fsharp-harmonic-minor", 8, "34123123", "43213212"],
  ["C# harmonic minor", "csharp-harmonic-minor", 8, "34123123", "32143212"],
  ["G# harmonic minor", "gsharp-harmonic-minor", 8, "34123123", "32143212"],
  ["Eb harmonic minor", "eb-harmonic-minor", 8, "21234123", "21432132"],
  ["D harmonic minor", "d-harmonic-minor", 8, "12312345", "54321321"],
  ["G harmonic minor", "g-harmonic-minor", 8, "12312345", "54321321"],
  ["C harmonic minor", "c-harmonic-minor", 8, "12312345", "54321321"],
  ["F harmonic minor", "f-harmonic-minor", 8, "12341234", "54321321"],
  ["Bb harmonic minor", "bb-harmonic-minor", 8, "21231234", "21321432"],
  // 12 Melodic Minor Scales (15 notes ascending + descending in Q1; 8 ascending in Q3)
  ["A melodic minor", "a-melodic-minor", 15, "12312345", "54321321"],
  ["E melodic minor", "e-melodic-minor", 15, "12312345", "54321321"],
  ["B melodic minor", "b-melodic-minor", 15, "12312345", "43214321"],
  ["F# melodic minor", "fsharp-melodic-minor", 15, "23123413", "43213212"],
  ["C# melodic minor", "csharp-melodic-minor", 15, "23123413", "32143212"],
  ["G# melodic minor", "gsharp-melodic-minor", 15, "34123123", "32143212"],
  ["Eb melodic minor", "eb-melodic-minor", 15, "21234123", "21432132"],
  ["D melodic minor", "d-melodic-minor", 15, "12312345", "54321321"],
  ["G melodic minor", "g-melodic-minor", 15, "12312345", "54321321"],
  ["C melodic minor", "c-melodic-minor", 15, "12312345", "54321321"],
  ["F melodic minor", "f-melodic-minor", 15, "12341234", "54321321"],
  ["Bb melodic minor", "bb-melodic-minor", 15, "21231234", "21321432"],
];

function semitoneOf(name: string): number {
  const pitch: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const acc = name.slice(1);
  const shift = acc === "##" || acc === "x" ? 2 : acc === "#" ? 1 : acc === "bb" ? -2 : acc === "b" ? -1 : 0;
  return (pitch[name[0]] + shift + 12) % 12;
}

describe("key selection", () => {
  it("cycles not selected → white → black → not selected", () => {
    expect(cycleKey(null)).toBe(false);
    expect(cycleKey(false)).toBe(true);
    expect(cycleKey(true)).toBe(null);
  });
  it("reports only incorrect note indexes", () => {
    expect(incorrectNotes([{ id: 0, name: "F#", isBlack: true }, { id: 1, name: "E#", isBlack: false }], [true, false])).toEqual([]);
    expect(incorrectNotes([{ id: 0, name: "F#", isBlack: true }, { id: 1, name: "E#", isBlack: false }], [false, true])).toEqual([0, 1]);
  });
});

describe("P1-1 retry keeps the notes that were already right", () => {
  const notes: ScaleNote[] = [
    { id: 0, name: "C", isBlack: false },
    { id: 1, name: "D", isBlack: false },
    { id: 2, name: "E", isBlack: false },
  ];
  it("clears only the wrong note", () => {
    expect(wrongNotesToClear(notes, [false, true, false])).toEqual([1]);
  });
  it("clears nothing when every note is right", () => {
    expect(wrongNotesToClear(notes, [false, false, false])).toEqual([]);
  });
  it("leaves notes that are still unanswered alone, since they already show ?", () => {
    expect(wrongNotesToClear(notes, [false, null, false])).toEqual([]);
    expect(wrongNotesToClear(notes, [null, true, null])).toEqual([1]);
  });
});

describe("routes and categories", () => {
  it("keeps D major on /d-major and off the old bare paths", () => {
    expect(questionPath("/d-major", 1)).toBe("/d-major/play");
    expect(questionPath("/d-major", 2)).toBe("/d-major/question2");
    expect(questionPath("/d-major", 3)).toBe("/d-major/question3");
    expect(previousPath("/d-major", 1)).toBe("/");
    expect(previousPath("/d-major", 2)).toBe("/d-major/play");
    expect(previousPath("/d-major", 3)).toBe("/d-major/question2");
  });
  it("redirects the legacy bare paths to D major", () => {
    const app = readFileSync(new URL("../../App.tsx", import.meta.url), "utf8");
    expect(app).toContain('path="/play"');
    expect(app).toContain('path="/question2"');
    expect(app).toContain('path="/question3"');
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/play"/);
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/question2"/);
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/question3"/);
    expect(app).toContain("${row.basePath}/play");
  });
  it("organises all 36 scales into three 12-scale categories with category-scoped nextScale", () => {
    expect(SCALE_ROWS).toHaveLength(36);
    expect(SCALE_META).toHaveLength(36);
    expect(scalesInCategory("major")).toHaveLength(12);
    expect(scalesInCategory("harmonic-minor")).toHaveLength(12);
    expect(scalesInCategory("melodic-minor")).toHaveLength(12);
    expect(nextScale("db-major").slug).toBe("c-major");
    expect(nextScale("bb-harmonic-minor").slug).toBe("a-harmonic-minor");
    expect(nextScale("bb-melodic-minor").slug).toBe("a-melodic-minor");
    expect(nextScale("a-harmonic-minor").slug).toBe("e-harmonic-minor");
  });
});

describe("answer options", () => {
  it("does not mutate the source options when shuffling", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    expect(shuffleOptions(items)).toHaveLength(4);
    expect(items.map(item => item.id)).toEqual(["a", "b", "c", "d"]);
  });
});

describe("P2-2 first-try summary", () => {
  it("counts a first-try answer and the attempts behind it", () => {
    expect(recordQuestion(emptyRun(), 1)).toEqual({ firstTry: 1, attempts: 1 });
    expect(recordQuestion(recordQuestion(emptyRun(), 1), 2)).toEqual({ firstTry: 1, attempts: 3 });
    expect(recordQuestion(recordQuestion(recordQuestion(emptyRun(), 1), 1), 1)).toEqual({ firstTry: 3, attempts: 3 });
  });

  describe("with sessionStorage", () => {
    beforeEach(() => {
      const store: Record<string, string> = {};
      const storage = {
        getItem: (key: string) => store[key] ?? null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        key: (index: number) => Object.keys(store)[index] ?? null,
        get length() { return Object.keys(store).length; },
        clear: () => { for (const key of Object.keys(store)) delete store[key]; },
      };
      vi.stubGlobal("sessionStorage", storage);
      vi.stubGlobal("window", { sessionStorage: storage, localStorage: storage });
    });

    it("carries one run across the three separate question pages", () => {
      expect(readRun("c-major")).toEqual(emptyRun());
      recordAttempts("c-major", 1);
      recordAttempts("c-major", 3);
      recordAttempts("c-major", 1);
      expect(readRun("c-major")).toEqual({ firstTry: 2, attempts: 5 });
      expect(readRun("a-harmonic-minor")).toEqual(emptyRun());
    });

    it("starts a fresh run when Question 1 reopens", () => {
      writeRun("c-major", { firstTry: 3, attempts: 3 });
      expect(resetRun("c-major")).toEqual(emptyRun());
      expect(readRun("c-major")).toEqual(emptyRun());
    });
  });
});

describe("P2-2 completed scales", () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => { store[key] = value; },
      removeItem: (key: string) => { delete store[key]; },
      key: (index: number) => Object.keys(store)[index] ?? null,
      get length() { return Object.keys(store).length; },
      clear: () => { for (const key of Object.keys(store)) delete store[key]; },
    });
  });

  it("remembers a scale once and ignores repeats", () => {
    expect(completedScales()).toEqual([]);
    markCompleted("c-major");
    markCompleted("c-major");
    markCompleted("a-harmonic-minor");
    expect(completedScales()).toEqual(["c-major", "a-harmonic-minor"]);
    expect(isCompleted("c-major")).toBe(true);
    expect(isCompleted("d-major")).toBe(false);
  });

  it("clears the whole record on reset", () => {
    markCompleted("c-major");
    resetCompleted();
    expect(completedScales()).toEqual([]);
  });
});

const rowsFile = readFileSync(new URL("./scaleData.ts", import.meta.url), "utf8");
const appFile = readFileSync(new URL("../../App.tsx", import.meta.url), "utf8");

for (const [label, slug, noteCount, rh, lh] of scales) {
  describe(`${label} regressions`, () => {
    it("keeps correctly classified piano keys, MIDI pitches, and percentage coordinates", () => {
      const { image, notes, dots } = SCORE_DATA[slug];
      const pitches = SCALE_PITCH[slug];
      expect(notes).toHaveLength(noteCount);
      expect(dots).toHaveLength(noteCount);
      expect(pitches).toHaveLength(noteCount);
      notes.forEach((note: ScaleNote, idx: number) => {
        const semitone = semitoneOf(note.name);
        expect(note.isBlack, `${slug} ${note.name}`).toBe([1, 3, 6, 8, 10].includes(semitone));
        expect(pitches[idx] % 12, `${slug} midi ${note.name}`).toBe(semitone);
      });
      dots.forEach((dot: { xPct: number; yPct: number }) => {
        expect(dot.xPct).toBeGreaterThan(0);
        expect(dot.xPct).toBeLessThan(100);
        expect(dot.yPct).toBeGreaterThan(0);
        expect(dot.yPct).toBeLessThan(100);
      });
      expect(IMAGE_SIZE[image], image).toBeDefined();
      expect(existsSync(new URL(`../../../public${image}`, import.meta.url)), image).toBe(true);
    });

    it("keeps exactly one correct RH/LH option, 16 drawable cells, and valid media", () => {
      const { image, options, cells } = FINGERING_DATA[slug];
      expect(options).toHaveLength(4);
      expect(cells).toHaveLength(16);
      const correct = options.filter(option => option.isCorrect);
      expect(correct).toHaveLength(1);
      expect(correct[0].rh.join("")).toBe(rh);
      expect(correct[0].lh.join("")).toBe(lh);
      expect(new Set(options.map(option => `${option.rh.join("")}/${option.lh.join("")}`)).size).toBe(4);
      const pct = (value: string) => Number.parseFloat(value);
      cells.forEach(cell => {
        expect(pct(cell.left)).toBeGreaterThan(0);
        expect(pct(cell.left) + pct(cell.width)).toBeLessThan(100);
        expect(pct(cell.top)).toBeGreaterThan(0);
        expect(pct(cell.top) + pct(cell.height)).toBeLessThan(100);
      });
      expect(new Set(cells.map(cell => cell.top)).size).toBe(2);
      expect(IMAGE_SIZE[image], image).toBeDefined();
      expect(existsSync(new URL(`../../../public${image}`, import.meta.url)), image).toBe(true);
    });

    it("keeps Q2 illustrations, English explanations, media entries, and routes", () => {
      const base = `/${slug}`;
      const illustrations = ILLUSTRATION_DATA[slug];
      expect(illustrations).toHaveLength(4);
      expect(illustrations.filter(option => option.isCorrect)).toHaveLength(1);
      expect(new Set(illustrations.map(option => option.src)).size).toBe(4);
      illustrations.forEach(option => {
        expect(option.src.startsWith("/media/") && option.src.endsWith(".webp")).toBe(true);
        expect(IMAGE_SIZE[option.src], option.src).toBeDefined();
        expect(existsSync(new URL(`../../../public${option.src}`, import.meta.url)), option.src).toBe(true);
      });
      expect(SCALE_MEDIA[slug]).toBeDefined();
      expect(ILLUSTRATION_NOTES[slug]?.length).toBeGreaterThan(20);
      expect(FINGERING_NOTES[slug]?.length).toBeGreaterThan(20);
      expect(questionPath(base, 1)).toBe(`${base}/play`);
      expect(previousPath(base, 2)).toBe(`${base}/play`);
      expect(previousPath(base, 3)).toBe(`${base}/question2`);
      expect(rowsFile).toContain(`slug: "${slug}"`);
      expect(appFile).toContain("ScaleIllustration");
      expect(appFile).toContain("ScaleFingering");
      expect(appFile).toContain("${row.basePath}/question2");
      expect(appFile).toContain("${row.basePath}/question3");
    });
  });
}

describe("P1-3 distractors are scale-specific", () => {
  const signatures = new Map<string, string>();
  for (const [label, slug] of scales) {
    const { options } = FINGERING_DATA[slug];
    const wrong = options.filter(option => !option.isCorrect);
    signatures.set(label, wrong.map(option => `${option.rh.join("")}/${option.lh.join("")}`).sort().join("|"));
  }

  it("gives every scale a different set of three wrong answers", () => {
    expect(new Set(signatures.values()).size).toBe(36);
  });

  it("no longer shares answers between C major and F major", () => {
    const split = (label: string) => new Set((signatures.get(label) as string).split("|"));
    const shared = [...split("C major")].filter(value => split("F major").has(value));
    expect(shared).toEqual([]);
  });

  it("keeps every wrong answer a plausible but different fingering", () => {
    for (const [, slug] of scales) {
      const { options } = FINGERING_DATA[slug];
      const correct = options.find(option => option.isCorrect)!;
      for (const option of options) {
        expect(option.rh).toHaveLength(8);
        expect(option.lh).toHaveLength(8);
        expect([...option.rh, ...option.lh].every(digit => digit >= 1 && digit <= 5), `${slug} ${option.id}`).toBe(true);
        if (option.isCorrect) continue;
        expect(`${option.rh.join("")}/${option.lh.join("")}`, `${slug} ${option.id}`)
          .not.toBe(`${correct.rh.join("")}/${correct.lh.join("")}`);
      }
    }
  });
});

describe("v3.1.0 minor scale QA regressions", () => {
  it("marks altered notes with external accidentals on all 24 minor scales", () => {
    for (const [, slug] of scales) {
      if (!slug.endsWith("-minor")) continue;
      const { notes } = SCORE_DATA[slug];
      if (slug.endsWith("-harmonic-minor")) {
        expect(notes[6].accidental, `${slug} raised 7th`).toBeDefined();
      } else {
        expect(notes[5].accidental, `${slug} raised 6th`).toBeDefined();
        expect(notes[6].accidental, `${slug} raised 7th`).toBeDefined();
        expect(notes[8].accidental, `${slug} descending 7th`).toBeDefined();
        expect(notes[9].accidental, `${slug} descending 6th`).toBeDefined();
      }
    }
  });

  it("separates adjacent note dots vertically on all 24 minor scales (no shared yPct)", () => {
    for (const [, slug] of scales) {
      if (!slug.endsWith("-minor")) continue;
      const { dots } = SCORE_DATA[slug];
      for (let i = 0; i < dots.length - 1; i++) {
        expect(Math.abs(dots[i].yPct - dots[i + 1].yPct), `${slug} notes ${i}-${i + 1}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("never uses missing-glyph U+1D12A double-sharp anywhere in UI data or explanations", () => {
    const explFile = readFileSync(new URL("./explanations.ts", import.meta.url), "utf8");
    const metaFile = readFileSync(new URL("./scaleMeta.ts", import.meta.url), "utf8");
    for (const src of [explFile, rowsFile, metaFile]) {
      expect(src).not.toContain("\u{1D12A}");
      expect(src).not.toContain("\\ud834\\udd2a");
    }
    expect(ILLUSTRATION_NOTES["gsharp-harmonic-minor"]).toContain("F×");
    expect(FINGERING_NOTES["gsharp-harmonic-minor"]).toContain("F×");
  });

  it("keeps verified Q3 fingering explanations for F#, C#, and B harmonic minor", () => {
    expect(FINGERING_NOTES["fsharp-harmonic-minor"]).toContain("thumb under on D to finish 1-2-3 (with 2 on E♯/F)");
    expect(FINGERING_NOTES["csharp-harmonic-minor"]).toContain("thumb on A to finish 1-2-3 (with 2 on B♯/C)");
    expect(FINGERING_NOTES["b-harmonic-minor"]).toContain("(F♯–G–A♯–B)");
  });

  it("attaches Q3 enharmonic dual labels to all 7 enharmonic minor fingering charts", () => {
    const expected: Record<string, string[]> = {
      "fsharp-harmonic-minor": ["E♯"],
      "fsharp-melodic-minor": ["E♯"],
      "csharp-harmonic-minor": ["B♯"],
      "csharp-melodic-minor": ["B♯"],
      "gsharp-harmonic-minor": ["F×"],
      "gsharp-melodic-minor": ["E♯", "F×"],
      "eb-harmonic-minor": ["C♭"],
    };
    for (const [slug, labels] of Object.entries(expected)) {
      const tags = FINGERING_DATA[slug].enharmonicTags ?? [];
      expect(tags.map(t => t.label), slug).toEqual(labels);
    }
  });

  it("never pairs House-rule minor scales with a dice distractor matching the scale black-key count", () => {
    const dicePips: Record<string, number> = {
      "/media/opt_c_major.webp": 0,
      "/media/opt_g_major.webp": 1,
      "/media/opt_dice_1_sit.webp": 1,
      "/media/opt_dice_1_left.webp": 1,
      "/media/opt_d_major.webp": 2,
      "/media/opt_dice_2_run.webp": 2,
      "/media/opt_dice_2_sweat.webp": 2,
      "/media/opt_dice_2_wave.webp": 2,
      "/media/opt_a_major.webp": 3,
      "/media/opt_dice_3_run.webp": 3,
      "/media/opt_e_major.webp": 4,
      "/media/opt_ab_major.webp": 4,
    };
    const houseChecks: [string, number[]][] = [
      ["b-harmonic-minor", [3]],
      ["f-harmonic-minor", [3]],
      ["bb-harmonic-minor", [4]],
      ["b-melodic-minor", [4, 2]],
      ["f-melodic-minor", [2, 4]],
      ["bb-melodic-minor", [3, 5]],
    ];
    for (const [slug, forbiddenCounts] of houseChecks) {
      const distractors = ILLUSTRATION_DATA[slug].filter(opt => !opt.isCorrect);
      for (const opt of distractors) {
        const pips = dicePips[opt.src];
        if (pips !== undefined) {
          expect(forbiddenCounts, `${slug} ambiguous distractor ${opt.src}`).not.toContain(pips);
        }
      }
    }
  });
});

describe("v3.2.0 Traditional Chinese localization", () => {
  it("provides Traditional Chinese Q2 and Q3 explanations for all 36 scales with zero missing glyphs", () => {
    const zhFile = readFileSync(new URL("./explanationsZh.ts", import.meta.url), "utf8");
    expect(zhFile).not.toContain("\u{1D12A}");
    for (const [, slug] of scales) {
      expect(ILLUSTRATION_NOTES_ZH[slug]?.length, `${slug} zh Q2`).toBeGreaterThan(10);
      expect(FINGERING_NOTES_ZH[slug]?.length, `${slug} zh Q3`).toBeGreaterThan(10);
    }
    expect(ILLUSTRATION_NOTES_ZH["gsharp-harmonic-minor"]).toContain("F×");
    expect(FINGERING_NOTES_ZH["gsharp-harmonic-minor"]).toContain("F×");
  });

  it("formats scale names, categories, key signatures, and dates cleanly in EN and ZH", () => {
    const cMajor = SCALE_META.find(s => s.slug === "c-major")!;
    const fsharpHarm = SCALE_META.find(s => s.slug === "fsharp-harmonic-minor")!;
    const bbMel = SCALE_META.find(s => s.slug === "bb-melodic-minor")!;
    expect(formatScaleName(cMajor, "en")).toBe("C major");
    expect(formatScaleName(cMajor, "zh")).toBe("C 大調");
    expect(formatScaleName(fsharpHarm, "zh")).toBe("F♯ 和聲小調");
    expect(formatScaleName(bbMel, "zh")).toBe("B♭ 旋律小調");
    expect(formatSignature("No sharps or flats", "zh")).toBe("無升降記號");
    expect(formatSignature("3 sharps", "zh")).toBe("3 個升號");
    expect(formatSignature("6 flats", "zh")).toBe("6 個降號");
    expect(formatCategoryLabel("major", "Major", "zh")).toBe("大調");
    expect(formatCategoryLabel("harmonic-minor", "Harmonic Minor", "zh")).toBe("和聲小調");
    expect(formatCategoryLabel("melodic-minor", "Melodic Minor", "zh")).toBe("旋律小調");
    expect(formatReleaseDate("6 December 2026", "zh")).toBe("2026 年 12 月 6 日");
    expect(formatReleaseDate("6 December 2026", "en")).toBe("6 December 2026");
  });

  it("keeps EN as default language and persists user choice via localStorage", () => {
    const i18nFile = readFileSync(new URL("./i18n.tsx", import.meta.url), "utf8");
    expect(i18nFile).toContain('const LANG_STORAGE_KEY = "scales-dots-lang-v1"');
    expect(i18nFile).toContain('return "en"');
  });
});