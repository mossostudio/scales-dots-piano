/** Local progress: which major scales are finished, plus each run's score.
 *
 *  Everything stays in localStorage / sessionStorage — there is no account and
 *  no backend — so a learner can close the tab and still see their tick marks.
 *  The tick marks persist; the per-run score only lives for the current visit.
 */

const DONE_KEY = "scales-dots-completed-v1";
const RUN_PREFIX = "scales-dots-run-v1:";

function readDone(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DONE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}

export function completedScales(): string[] {
  return readDone();
}

export function isCompleted(slug: string) {
  return readDone().includes(slug);
}

/** Returns the updated list so callers can re-render without another read. */
export function markCompleted(slug: string): string[] {
  const done = readDone();
  if (done.includes(slug)) return done;
  const next = [...done, slug];
  try {
    window.localStorage.setItem(DONE_KEY, JSON.stringify(next));
  } catch {
    /* private mode: the ticks simply will not persist */
  }
  return next;
}

export function resetCompleted() {
  try {
    window.localStorage.removeItem(DONE_KEY);
    for (const key of Object.keys(window.sessionStorage)) {
      if (key.startsWith(RUN_PREFIX)) window.sessionStorage.removeItem(key);
    }
  } catch {
    /* nothing to clear */
  }
}

/** One practice run: three questions, each either first-try or not. */
export type RunResult = {
  firstTry: number;
  attempts: number;
};

export function emptyRun(): RunResult {
  return { firstTry: 0, attempts: 0 };
}

/** Record one question. `attempts` counts how many Check Answer presses it took. */
export function recordQuestion(run: RunResult, attempts: number): RunResult {
  return {
    firstTry: run.firstTry + (attempts === 1 ? 1 : 0),
    attempts: run.attempts + Math.max(1, attempts),
  };
}

/* ------------------------------------------------------------------ *
 * Per-scale run, kept in sessionStorage
 *
 * Questions 1–3 live on three separate routes, so each page reads the run
 * started by the previous one. A run is reset when Question 1 is opened or
 * when the learner presses "Practise Again", which keeps the summary to one
 * single pass of the three questions.
 * ------------------------------------------------------------------ */

export function readRun(slug: string): RunResult {
  if (typeof window === "undefined") return emptyRun();
  try {
    const raw = window.sessionStorage.getItem(RUN_PREFIX + slug);
    const parsed = raw ? (JSON.parse(raw) as Partial<RunResult>) : null;
    if (!parsed || typeof parsed.firstTry !== "number" || typeof parsed.attempts !== "number") return emptyRun();
    return { firstTry: parsed.firstTry, attempts: parsed.attempts };
  } catch {
    return emptyRun();
  }
}

export function writeRun(slug: string, run: RunResult): RunResult {
  try {
    window.sessionStorage.setItem(RUN_PREFIX + slug, JSON.stringify(run));
  } catch {
    /* private mode: the summary is simply not carried between pages */
  }
  return run;
}

export function resetRun(slug: string): RunResult {
  try {
    window.sessionStorage.removeItem(RUN_PREFIX + slug);
  } catch {
    /* nothing to clear */
  }
  return emptyRun();
}

/** Adds one answered question to the stored run and returns the new total. */
export function recordAttempts(slug: string, attempts: number): RunResult {
  return writeRun(slug, recordQuestion(readRun(slug), attempts));
}