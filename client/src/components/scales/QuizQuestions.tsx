import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Check, X, MoveHorizontal, RotateCcw } from "lucide-react";
import { AnswerBar, CompletionDialog, QuizLayout } from "./QuizLayout";
import { playNote, playScale, unlockAudio } from "./audio";
import { FINGERING_NOTES, ILLUSTRATION_NOTES } from "./explanations";
import { SCALE_MEDIA, SCALE_PITCH, scaleSlug } from "./scaleMedia";
import { nextScale } from "./scaleMeta";
import { aspectStyle, markImageDecoded, preloadImages, useImageReady } from "./useImageReady";
import { markCompleted, readRun, recordAttempts, resetRun, type RunResult } from "./progress";
import {
  cycleKey, incorrectNotes, questionPath, shuffleOptions, wrongNotesToClear,
  type DigitCover, type EnharmonicTag, type FingeringOption, type IllustrationOption,
  type KeySelection, type NoteDot, type ScaleNote,
} from "./quizLogic";

type PageProps = { scale: string; basePath: string };

/* ------------------------------------------------------------------ *
 * Shared picture frame
 *
 * The white card keeps its final size before the bitmap arrives, so the
 * question never flashes an empty box. The image itself is decoded first
 * and eased in, and nothing is lazy any more: these pictures are the
 * question, not decoration further down the page.
 * ------------------------------------------------------------------ */
function ScoreFrame({ src, alt, className, children }: {
  src: string; alt: string; className?: string; children?: React.ReactNode;
}) {
  const ready = useImageReady(src);
  return <div className={`score-sheet${ready ? " is-ready" : ""}${className ? ` ${className}` : ""}`} style={aspectStyle(src)}>
    <span className="score-skeleton" aria-hidden="true" />
    <img src={src} alt={alt} draggable={false} decoding="async" onLoad={() => markImageDecoded(src)} />
    {children}
  </div>;
}

/** Single-choice questions get two attempts: the first miss only marks the
 *  chosen card red, the second miss reveals the answer. */
function useSingleChoice<T extends { id: string; isCorrect: boolean }>(source: T[]) {
  const [options] = useState(() => shuffleOptions(source));
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const locked = useRef(false);
  const chosen = options.find(option => option.id === selected);
  const correct = submitted && !!chosen?.isCorrect;
  const outOfTries = submitted && !correct && attempts >= 2;
  const showAnswer = revealed || outOfTries;

  const check = useCallback(() => {
    if (!selected || locked.current) return;
    locked.current = true;
    setSubmitted(true);
    setAttempts(count => count + 1);
  }, [selected]);

  const retry = useCallback(() => {
    locked.current = false;
    setSelected(null);
    setSubmitted(false);
  }, []);

  const reveal = useCallback(() => setRevealed(true), []);

  return {
    options, selected, submitted, correct, attempts, showAnswer, revealed,
    select(id: string) {
      if (locked.current && !outOfTries) return;
      if (outOfTries) return;
      setSelected(id);
    },
    check, retry, reveal,
  };
}

/* ------------------------------------------------------------------ *
 * Question 1 — Black or White?
 * ------------------------------------------------------------------ */
export function BlackWhiteQuestion({ scale, basePath, notes, dots, image }: PageProps & {
  notes: ScaleNote[]; dots: NoteDot[]; image: string;
}) {
  const [, navigate] = useLocation();
  const slug = scaleSlug(basePath);
  const [selections, setSelections] = useState<KeySelection[]>(() => notes.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const locked = useRef(false);
  const pulseTimers = useRef<number[]>([]);
  const wrong = submitted ? incorrectNotes(notes, selections) : [];
  const ready = selections.every(value => value !== null);
  const correct = submitted && wrong.length === 0;
  const pitches = SCALE_PITCH[slug];
  const media = SCALE_MEDIA[slug];

  const clearPulseTimers = useCallback(() => {
    pulseTimers.current.forEach(id => window.clearTimeout(id));
    pulseTimers.current = [];
  }, []);

  useEffect(() => () => clearPulseTimers(), [clearPulseTimers]);

  // Question 2 needs its four illustrations and Question 3 its fingering sheet;
  // warm all five while the learner is still reading the score, so the next
  // screens never start from an empty white card.
  useEffect(() => {
    preloadImages([...media.illustration, media.fingering]);
  }, [media]);

  // Opening Question 1 always begins a fresh run for this scale.
  useEffect(() => { resetRun(slug); }, [slug]);

  useEffect(() => {
    if (!correct) return;
    const gap = pitches.length > 8 ? 0.13 : 0.16;
    playScale(pitches, gap);
    recordAttempts(slug, attempts);
    // Synchronize a gentle pulse on each note dot in time with the scale playback.
    clearPulseTimers();
    pitches.forEach((_, index) => {
      const id = window.setTimeout(() => setPlayingIndex(index), Math.round(index * gap * 1000));
      pulseTimers.current.push(id);
    });
    const endId = window.setTimeout(() => setPlayingIndex(null), Math.round((pitches.length * gap + 0.35) * 1000));
    pulseTimers.current.push(endId);
    // deliberately no auto-advance: P1 asks for a button, not a 1s jump
  }, [correct]); // eslint-disable-line react-hooks/exhaustive-deps

  function check() {
    if (!ready || locked.current) return;
    unlockAudio();
    locked.current = true;
    setSubmitted(true);
    setAttempts(count => count + 1);
  }

  // P1-1: keep every note that was already right, clear only the mistakes.
  function retry() {
    locked.current = false;
    const clear = new Set(wrongNotesToClear(notes, selections));
    setSelections(values => values.map((value, index) => clear.has(index) ? null : value));
    setSubmitted(false);
  }

  const wide = notes.length > 8;

  return <QuizLayout scale={scale} basePath={basePath} step={1} title="Black or White?" instruction="Tap or click each note to cycle: ? → White key → Black key → ?.">
    <section className="score-panel" aria-label="Interactive scale score">
      <div className="score-panel-top">
        <span>Read the notes. Choose the keys.</span>
        <span>{selections.filter(value => value !== null).length} / {notes.length} selected</span>
      </div>
      <div className="score-scroll" tabIndex={0} aria-label="Scale score. On a small screen, scroll horizontally to see all notes.">
        <ScoreFrame src={image} alt={`${scale} scale score`} className={`score-sheet-notes${wide ? " is-wide" : ""}`}>
          {dots.map((dot, index) => {
            const note = notes[index];
            const selected = selections[index];
            const isWrong = submitted && wrong.includes(index);
            const isPlaying = playingIndex === index;
            const state = selected === null ? "unset" : selected ? "black" : "white";
            const label = selected === null ? "?" : selected ? "B" : "W";
            const lockedOut = submitted && !isWrong;
            const accidentalDesc = note?.accidental ? ` (${note.accidental})` : "";
            const enharmonicDesc = note?.enharmonic ? `, spelled ${note.enharmonic}` : "";
            return <button key={index} type="button"
              className={`note-dot note-${state}${submitted ? isWrong ? " note-incorrect" : " note-correct" : ""}${isPlaying ? " is-playing" : ""}`}
              style={{ left: `${dot.xPct}%`, top: `${dot.yPct}%`, width: `${dot.rPct * 2.3}%` }}
              aria-label={`Note ${index + 1}${accidentalDesc}${enharmonicDesc}: ${selected === null ? "not selected" : selected ? "black key" : "white key"}${submitted ? isWrong ? ", incorrect" : ", correct" : ". Activate to change"}`}
              aria-disabled={lockedOut || (submitted && isWrong === false)}
              data-note-index={index}
              onClick={() => {
                if (lockedOut) return;
                unlockAudio();
                playNote(pitches[index]);
                clearPulseTimers();
                setPlayingIndex(index);
                pulseTimers.current.push(window.setTimeout(() => setPlayingIndex(current => current === index ? null : current), 260));
                setSelections(values => values.map((value, i) => i === index ? cycleKey(value) : value));
              }}>
              {note?.accidental && <span className="note-accidental" aria-hidden="true">{note.accidental}</span>}
              {note?.enharmonic && <span className="note-enharmonic" aria-hidden="true">{note.enharmonic}</span>}
              <span>{label}</span>
              {submitted && <span className="note-result" aria-hidden="true">{isWrong ? <X size={12} /> : <Check size={12} />}</span>}
            </button>;
          })}
        </ScoreFrame>
      </div>
      <p className={`score-scroll-hint${wide ? " is-wide-hint" : ""}`}><MoveHorizontal size={16} aria-hidden="true" /> Scroll sideways to see all {notes.length} notes.</p>
    </section>
    <div className="key-legend" aria-label="Key selection legend">
      <span><i className="legend-unset">?</i> Not selected</span>
      <span><i className="legend-white">W</i> White key</span>
      <span><i className="legend-black">B</i> Black key</span>
    </div>
    <AnswerBar ready={ready} submitted={submitted} correct={correct} step={1}
      hint={`Select all ${notes.length} notes to check your answer.`}
      wrongMessage="Not quite. The highlighted notes are the ones to change — the rest are already right."
      nextLabel="Next Question"
      onCheck={check} onRetry={retry} onNext={() => navigate(questionPath(basePath, 2))} />
  </QuizLayout>;
}

/* ------------------------------------------------------------------ *
 * Question 2 — Pick the Illustration
 * ------------------------------------------------------------------ */
export function IllustrationQuestion({ scale, basePath, options: source }: PageProps & { options: IllustrationOption[] }) {
  const [, navigate] = useLocation();
  const slug = scaleSlug(basePath);
  const choice = useSingleChoice(source);
  const explanation = ILLUSTRATION_NOTES[slug];
  const media = SCALE_MEDIA[slug];

  useEffect(() => {
    // Question 3's fingering sheet is the next thing the learner will see.
    preloadImages([media.fingering]);
  }, [media]);

  // The run is recorded once the question ends, whether that is a right
  // answer or the second miss that reveals the answer (P1-2).
  useEffect(() => {
    if (!choice.correct && !choice.showAnswer) return;
    recordAttempts(slug, choice.attempts);
  }, [choice.correct, choice.showAnswer]); // eslint-disable-line react-hooks/exhaustive-deps

  const finished = choice.correct || choice.showAnswer;
  const instruction = slug === "gsharp-melodic-minor"
    ? `Which illustration belongs to ${scale} (descending key set)? Select one of the four images.`
    : `Which illustration belongs to ${scale}? Select one of the four images.`;

  return <QuizLayout scale={scale} basePath={basePath} step={2} title="Pick the Illustration"
    instruction={instruction}>
    <div className="illustration-options" role="group" aria-label="Illustration options">
      {choice.options.map((option, index) => {
        const selected = choice.selected === option.id;
        const showRight = choice.correct || choice.showAnswer;
        const right = showRight && option.isCorrect;
        const wrong = choice.revealed && selected && !option.isCorrect;
        const firstMiss = choice.submitted && !choice.correct && !choice.showAnswer && selected;
        return <button key={option.id} type="button"
          className={`quiz-choice illustration-card${selected ? " is-selected" : ""}${right ? " is-right" : ""}${(wrong || firstMiss) ? " is-wrong" : ""}`}
          aria-label={`Illustration option ${index + 1}${right ? ", correct answer" : wrong || firstMiss ? ", incorrect" : ""}`}
          aria-pressed={selected} aria-disabled={choice.correct || choice.showAnswer}
          onClick={() => { unlockAudio(); choice.select(option.id); }}>
          <span className="illustration-frame" style={aspectStyle(option.src)}>
            <IllustrationImage src={option.src} index={index} />
          </span>
          {selected && !choice.submitted && <span className="choice-indicator" aria-hidden="true"><Check size={17} /></span>}
          {(right || wrong || firstMiss) && <span className={`choice-result${right ? " result-right" : " result-wrong"}`} aria-hidden="true">
            {right ? <Check size={17} /> : <X size={17} />}
          </span>}
        </button>;
      })}
    </div>
    {finished && explanation && <aside className="explanation-card" aria-live="polite">
      <p className="explanation-label">{choice.correct ? "Why this one" : "The correct illustration"}</p>
      <p>{explanation}</p>
    </aside>}
    {choice.submitted && !choice.correct && !choice.showAnswer
      ? <div className="answer-bar answer-wrong">
        <div className="answer-message" role="status" aria-live="polite">
          <span className="feedback-symbol" aria-hidden="true">×</span>
          <p>That illustration belongs to another scale. Look again — you have one more try.</p>
        </div>
        <button type="button" className="quiz-button quiz-retry" onClick={choice.retry}>
          <RotateCcw size={17} aria-hidden="true" /> Try Again
        </button>
      </div>
      : choice.showAnswer && !choice.correct
        ? <div className="answer-bar answer-wrong">
          <div className="answer-message" role="status" aria-live="polite">
            <span className="feedback-symbol" aria-hidden="true">×</span>
            <p>That illustration belongs to another scale. The correct one is marked in green.</p>
          </div>
          <button type="button" className="quiz-button quiz-primary" onClick={() => navigate(questionPath(basePath, 3))}>
            Next Question <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        : <AnswerBar ready={choice.selected !== null} submitted={choice.submitted} correct={choice.correct}
          step={2} hint="Select an illustration to check your answer."
          wrongMessage="That illustration belongs to another scale."
          nextLabel="Next Question"
          onCheck={choice.check} onRetry={() => { choice.reveal(); }} onNext={() => navigate(questionPath(basePath, 3))} />}
  </QuizLayout>;
}

function IllustrationImage({ src, index }: { src: string; index: number }) {
  const ready = useImageReady(src);
  return <>
    <span className={`score-skeleton${ready ? " is-hidden" : ""}`} aria-hidden="true" />
    <img src={src} alt={`Illustration option ${index + 1}`} draggable={false} decoding="async"
      onLoad={() => markImageDecoded(src)}
      className={ready ? "is-ready" : ""} />
  </>;
}

/* ------------------------------------------------------------------ *
 * Question 3 — Select the Fingering
 * ------------------------------------------------------------------ */
export function FingeringQuestion({ scale, basePath, image, cells, options: source, enharmonicTags }: PageProps & {
  image: string; cells: DigitCover[]; options: FingeringOption[]; enharmonicTags?: EnharmonicTag[];
}) {
  const slug = scaleSlug(basePath);
  const choice = useSingleChoice(source);
  const [complete, setComplete] = useState(false);
  const [run, setRun] = useState<RunResult>(() => readRun(slug));
  const note = FINGERING_NOTES[slug];
  const pitches = SCALE_PITCH[slug];
  const isMelodic = slug.endsWith("-melodic-minor");

  // Warm the next scale's Q1 score so pressing "Next Scale" transitions seamlessly.
  useEffect(() => {
    const nextMedia = SCALE_MEDIA[nextScale(slug).slug];
    if (nextMedia?.play) preloadImages([nextMedia.play]);
  }, [slug]);

  // The blank cells show the fingering of whatever option is currently selected,
  // which turns the choice into an instant visual preview (P1-3).
  const preview = useMemo(() => {
    const picked = choice.options.find(option => option.id === choice.selected);
    return picked ? [...picked.rh, ...picked.lh] : null;
  }, [choice.options, choice.selected]);

  useEffect(() => {
    if (!choice.correct) return;
    playScale(pitches, pitches.length > 8 ? 0.13 : 0.16);
  }, [choice.correct]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!choice.correct && !choice.showAnswer) return;
    recordAttempts(slug, choice.attempts);
  }, [choice.correct, choice.showAnswer]); // eslint-disable-line react-hooks/exhaustive-deps

  // The summary opens on the Finish button, never on a timer (P2-2).
  function finish() {
    setRun(readRun(slug));
    markCompleted(slug);
    setComplete(true);
  }

  const finished = choice.correct || choice.showAnswer;
  const instruction = isMelodic
    ? `Which ascending (1 octave) fingering combination is correct for ${scale}? Select one answer.`
    : `Which fingering combination is correct for ${scale}? Select one answer.`;

  return <QuizLayout scale={scale} basePath={basePath} step={3} title="Select the Fingering"
    instruction={instruction}>
    <section className="fingering-score-panel" aria-label="Scale score with the finger numbers left blank">
      {isMelodic && <div className="fingering-panel-top">
        <span>Ascending (1 octave)</span>
        <span>Right &amp; Left Hand</span>
      </div>}
      <ScoreFrame src={image} alt={`${scale} fingering score with the finger numbers left blank`}>
        {cells.map((cell, index) => {
          const digit = preview?.[index];
          return <span key={index}
            className={`fingering-cell${digit ? " has-digit" : ""}${choice.correct ? " is-right" : ""}`}
            style={cell} aria-hidden="true">
            {digit ?? ""}
          </span>;
        })}
        {enharmonicTags?.map(tag => {
          const cell = cells[tag.index];
          if (!cell) return null;
          const centerX = Number.parseFloat(cell.left) + Number.parseFloat(cell.width) / 2;
          return <span key={tag.index} className="fingering-enharmonic"
            style={{ left: `${centerX.toFixed(2)}%` }}
            aria-label={`Enharmonic spelling ${tag.label}`}>
            {tag.label}
          </span>;
        })}
      </ScoreFrame>
    </section>
    <div className="fingering-options" role="group" aria-label="Fingering options">
      {choice.options.map((option, index) => {
        const selected = choice.selected === option.id;
        const showRight = choice.correct || choice.showAnswer;
        const right = showRight && option.isCorrect;
        const wrong = choice.revealed && selected && !option.isCorrect;
        const firstMiss = choice.submitted && !choice.correct && !choice.showAnswer && selected;
        const letter = String.fromCharCode(65 + index);
        return <button key={option.id} type="button"
          className={`quiz-choice fingering-card${selected ? " is-selected" : ""}${right ? " is-right" : ""}${(wrong || firstMiss) ? " is-wrong" : ""}`}
          aria-label={`Fingering option ${letter}. Right hand: ${option.rh.join(", ")}. Left hand: ${option.lh.join(", ")}${right ? ". Correct answer" : wrong || firstMiss ? ". Incorrect" : ""}`}
          aria-pressed={selected} aria-disabled={choice.correct || choice.showAnswer}
          onClick={() => { unlockAudio(); choice.select(option.id); }}>
          <div className="fingering-card-top">
            <span className="option-letter" aria-hidden="true">{letter}</span>
            <span>{right ? "Correct answer" : firstMiss ? "Not this one" : selected ? "Selected" : "Fingering option"}</span>
            {(selected || right) && <span className="fingering-card-check" aria-hidden="true">
              {(wrong || firstMiss) ? <X size={17} /> : <Check size={17} />}
            </span>}
          </div>
          <div className="hand-row"><span className="hand-label">Right Hand (RH)</span>
            <span className="finger-digits" aria-hidden="true">{option.rh.map((digit, i) => <span key={i}>{digit}</span>)}</span></div>
          <div className="hand-row"><span className="hand-label">Left Hand (LH)</span>
            <span className="finger-digits" aria-hidden="true">{option.lh.map((digit, i) => <span key={i}>{digit}</span>)}</span></div>
        </button>;
      })}
    </div>
    {finished && note && <aside className="explanation-card" aria-live="polite">
      <p className="explanation-label">{choice.correct ? "Fingering point" : "The correct fingering"}</p>
      <p>{note}</p>
    </aside>}
    {choice.submitted && !choice.correct && !choice.showAnswer
      ? <div className="answer-bar answer-wrong">
        <div className="answer-message" role="status" aria-live="polite">
          <span className="feedback-symbol" aria-hidden="true">×</span>
          <p>Not this one. Read the two rows again — you have one more try.</p>
        </div>
        <button type="button" className="quiz-button quiz-retry" onClick={choice.retry}>
          <RotateCcw size={17} aria-hidden="true" /> Try Again
        </button>
      </div>
      : choice.showAnswer && !choice.correct
        ? <div className="answer-bar answer-wrong">
          <div className="answer-message" role="status" aria-live="polite">
            <span className="feedback-symbol" aria-hidden="true">×</span>
            <p>Not this one. The correct fingering is marked in green.</p>
          </div>
          <button type="button" className="quiz-button quiz-primary" onClick={finish}>
            Finish
          </button>
        </div>
        : <AnswerBar ready={choice.selected !== null} submitted={choice.submitted} correct={choice.correct}
          step={3} hint="Select a fingering option to check your answer."
          wrongMessage="Not this one."
          nextLabel="Finish"
          onCheck={choice.check} onRetry={() => { choice.reveal(); }} onNext={finish} />}
    <CompletionDialog open={complete} scale={scale} basePath={basePath} run={run} onClose={() => setComplete(false)} />
  </QuizLayout>;
}
