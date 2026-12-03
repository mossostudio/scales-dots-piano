import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { cycleKey, incorrectNotes, previousPath, questionPath, shuffleOptions, wrongNotesToClear, type ScaleNote } from "./quizLogic";
import {
  completedScales, emptyRun, isCompleted, markCompleted, readRun, recordAttempts, recordQuestion,
  resetCompleted, resetRun, writeRun,
} from "./progress";
import { FINGERING_DATA, ILLUSTRATION_DATA, SCORE_DATA } from "./scaleData";

const scales = [
  ["C", "CMajor", "c-major", "12312345", "54321321"],
  ["G", "GMajor", "g-major", "12312345", "54321321"],
  ["D", "DMajor", "d-major", "12312345", "54321321"],
  ["A", "AMajor", "a-major", "12312345", "54321321"],
  ["E", "EMajor", "e-major", "12312345", "54321321"],
  ["B", "BMajor", "b-major", "12312345", "43214321"],
  ["F#", "FsharpMajor", "fsharp-major", "23412312", "43213212"],
  ["F", "FMajor", "f-major", "12341234", "54321321"],
  ["Bb", "BbMajor", "bb-major", "21231234", "32143213"],
  ["Eb", "EbMajor", "eb-major", "31234123", "32143213"],
  ["Ab", "AbMajor", "ab-major", "34123123", "32143213"],
  ["Db", "DbMajor", "db-major", "23123412", "32143212"],
];
// The scale data now lives in one table instead of thirty-six page files, so the
// tests read it directly. `SCALE_ROWS` supplies the slug each row is keyed by.
function constants(slug: string, which: "score" | "fingering" | "illustration") {
  if (which === "score") return SCORE_DATA[slug];
  if (which === "fingering") return FINGERING_DATA[slug];
  return ILLUSTRATION_DATA[slug];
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

describe("routes", () => {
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
    // D major is generated from SCALE_ROWS like every other scale, so the literal
    // path no longer appears; what must remain is the redirect for old bookmarks.
    expect(app).toContain('path="/play"');
    expect(app).toContain('path="/question2"');
    expect(app).toContain('path="/question3"');
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/play"/);
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/question2"/);
    expect(app).toMatch(/<Redirect[\s\S]*?to="\/d-major\/question3"/);
    expect(app).toContain("${row.basePath}/play");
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
      expect(readRun("g-major")).toEqual(emptyRun());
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
    markCompleted("g-major");
    expect(completedScales()).toEqual(["c-major", "g-major"]);
    expect(isCompleted("c-major")).toBe(true);
    expect(isCompleted("d-major")).toBe(false);
  });

  it("clears the whole record on reset", () => {
    markCompleted("c-major");
    resetCompleted();
    expect(completedScales()).toEqual([]);
  });
});

for (const [label, prefix, slug, rh, lh] of scales) {
  describe(`${label} major regressions`, () => {
    it("keeps 8 correctly classified piano keys and original percentage coordinates", () => {
      const { notes, dots } = constants(slug, "score");
      const pitch: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
      expect(notes).toHaveLength(8); expect(dots).toHaveLength(8);
      notes.forEach((note: ScaleNote) => {
        const semitone = (pitch[note.name[0]] + (note.name.includes("#") ? 1 : note.name.includes("b") ? -1 : 0) + 12) % 12;
        expect(note.isBlack, note.name).toBe([1, 3, 6, 8, 10].includes(semitone));
      });
      dots.forEach((dot: { xPct: number; yPct: number }) => { expect(dot.xPct).toBeGreaterThan(0); expect(dot.xPct).toBeLessThan(100); expect(dot.yPct).toBeGreaterThan(0); expect(dot.yPct).toBeLessThan(100); });
    });

    it("keeps exactly one correct RH/LH option and 16 drawable cells", () => {
      const { options, cells } = constants(slug, "fingering");
      expect(options).toHaveLength(4); expect(cells).toHaveLength(16);
      const correct = options.filter((option: { isCorrect: boolean }) => option.isCorrect);
      expect(correct).toHaveLength(1); expect(correct[0].rh.join("")).toBe(rh); expect(correct[0].lh.join("")).toBe(lh);
      expect(new Set(options.map((option: { rh: number[]; lh: number[] }) => `${option.rh.join("")}/${option.lh.join("")}`)).size).toBe(4);
    });

    it("puts all 16 cells inside the sheet and above the note row", () => {
      const { cells } = constants(slug, "fingering");
      const pct = (value: string) => Number.parseFloat(value);
      cells.forEach((cell: { top: string; left: string; width: string; height: string }) => {
        expect(pct(cell.left)).toBeGreaterThan(0);
        expect(pct(cell.left) + pct(cell.width)).toBeLessThan(100);
        expect(pct(cell.top) + pct(cell.height)).toBeLessThan(100);
      });
      const tops = new Set(cells.map((cell: { top: string }) => cell.top));
      expect(tops.size).toBe(2); // one row for RH, one for LH
    });

    it("keeps Q2 illustrations, Q3 fingering, and restart/previous routes", () => {
      const base = `/${slug}`;
      const illustrations = constants(slug, "illustration");
      expect(illustrations).toHaveLength(4);
      expect(illustrations.filter((option: { isCorrect: boolean }) => option.isCorrect)).toHaveLength(1);
      expect(illustrations.every((option: { src: string }) => option.src.startsWith("/media/") && option.src.endsWith(".webp"))).toBe(true);
      expect(questionPath(base, 1)).toBe(`${base}/play`);
      expect(previousPath(base, 2)).toBe(`${base}/play`);
      expect(previousPath(base, 3)).toBe(`${base}/question2`);
      // Every scale is rendered from the same three routes, driven by SCALE_ROWS.
      const rows = readFileSync(new URL("./scaleData.ts", import.meta.url), "utf8");
      expect(rows).toContain(`slug: "${slug}"`);
      const app = readFileSync(new URL("../../App.tsx", import.meta.url), "utf8");
      expect(app).toContain("ScaleIllustration");
      expect(app).toContain("ScaleFingering");
      expect(app).toContain("${row.basePath}/question2");
      expect(app).toContain("${row.basePath}/question3");
    });
  });
}

describe("P1-3 distractors are scale-specific", () => {
  const signatures = new Map<string, string>();
  for (const [label, , slug] of scales) {
    const { options } = constants(slug, "fingering");
    const wrong = options.filter((option: { isCorrect: boolean }) => !option.isCorrect);
    signatures.set(label, wrong.map((option: { rh: number[]; lh: number[] }) => `${option.rh.join("")}/${option.lh.join("")}`).sort().join("|"));
  }

  it("gives every scale a different set of three wrong answers", () => {
    expect(new Set(signatures.values()).size).toBe(12);
  });

  it("no longer shares answers between C major and F major", () => {
    const split = (label: string) => new Set((signatures.get(label) as string).split("|"));
    const shared = [...split("C")].filter(value => split("F").has(value));
    expect(shared).toEqual([]);
  });

  it("keeps every wrong answer a plausible but different fingering", () => {
    for (const [, , slug] of scales) {
      const { options } = constants(slug, "fingering");
      const correct = options.find((option: { isCorrect: boolean }) => option.isCorrect);
      for (const option of options) {
        expect(option.rh).toHaveLength(8);
        expect(option.lh).toHaveLength(8);
        expect([...option.rh, ...option.lh].every((digit: number) => digit >= 1 && digit <= 5), `${slug} ${option.id}`).toBe(true);
        if (option.isCorrect) continue;
        expect(`${option.rh.join("")}/${option.lh.join("")}`, `${slug} ${option.id}`)
          .not.toBe(`${correct.rh.join("")}/${correct.lh.join("")}`);
      }
    }
  });
});