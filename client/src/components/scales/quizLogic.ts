export type KeySelection = null | boolean;
export type QuizStep = 1 | 2 | 3;
export type ScaleAccidental = "♯" | "♮" | "×" | "♭";
export type ScaleNote = {
  id: number;
  name: string;
  isBlack: boolean;
  accidental?: ScaleAccidental;
  enharmonic?: string;
};
export type NoteDot = { xPct: number; yPct: number; rPct: number };
export type IllustrationOption = { id: string; label: string; src: string; isCorrect: boolean };
export type FingeringOption = { id: string; rh: number[]; lh: number[]; isCorrect: boolean };
export type DigitCover = { top: string; left: string; width: string; height: string };
export type EnharmonicTag = { index: number; label: string };

export function cycleKey(selection: KeySelection): KeySelection {
  return selection === null ? false : selection === false ? true : null;
}

export function incorrectNotes(notes: ScaleNote[], selections: KeySelection[]) {
  return notes.flatMap((note, index) => selections[index] !== note.isBlack ? [index] : []);
}

/** Indexes to reset after a wrong attempt.
 *
 *  P1-1: a retry keeps every note that was already correct and only clears the
 *  mistakes, so a learner who missed one note out of eight taps one note again
 *  instead of eight. Unanswered notes are left unanswered rather than cleared. */
export function wrongNotesToClear(notes: ScaleNote[], selections: KeySelection[]) {
  return incorrectNotes(notes, selections).filter(index => selections[index] !== null);
}

export function questionPath(basePath: string, step: QuizStep): string {
  return `${basePath}/${step === 1 ? "play" : `question${step}`}`;
}

export function previousPath(basePath: string, step: QuizStep): string {
  return step === 1 ? "/" : questionPath(basePath, (step - 1) as QuizStep);
}

export function scheduleAdvance(callback: () => void, delay: number): () => void {
  const timer = setTimeout(callback, delay);
  return () => clearTimeout(timer);
}

export function shuffleOptions<T>(options: T[]): T[] {
  const result = [...options];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
