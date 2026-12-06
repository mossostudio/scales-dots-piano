import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Check, Home, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { previousPath, questionPath, type QuizStep } from "./quizLogic";
import { isMuted, playNote, subscribeSound, toggleMuted, unlockAudio } from "./audio";
import { SCALE_META, nextScale, scaleOf, scaleSlug } from "./scaleMeta";
import { APP_RELEASED, APP_VERSION } from "./version";
import type { RunResult } from "./progress";

const TAB_STORAGE_KEY = "scales-dots-category-v1";

export const QUIZ_STEPS = ["Keys", "Illustration", "Fingering"] as const;

export function BrandDots() {
  return <span className="brand-dots" aria-hidden="true"><i /><i /><i /><i /></span>;
}

/** Sound toggle, top bar on every screen.
 *  It starts on; the first click is also what lets the browser build the
 *  AudioContext, so unmuting plays one short note to show that it works. */
export function SoundToggle() {
  const [muted, setMuted] = useState(() => isMuted());
  useEffect(() => { const stop = subscribeSound(setMuted); return () => { stop(); }; }, []);
  return <button type="button" className={`sound-toggle${muted ? " is-muted" : ""}`}
    aria-pressed={!muted}
    aria-label={muted ? "Turn piano sound on" : "Mute piano sound"}
    title={muted ? "Turn piano sound on" : "Mute piano sound"}
    onClick={() => {
      unlockAudio();
      const nowMuted = toggleMuted();
      if (!nowMuted) playNote(72, 0, 0.8);
    }}>
    {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
    <span>{muted ? "Muted" : "Sound On"}</span>
  </button>;
}

export function QuizBrand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className="quiz-brand" aria-label="Scales Dots for Piano — Home">
    <BrandDots />
    <span>Scales Dots<span className="brand-for">{compact ? "" : " for Piano"}</span></span>
  </Link>;
}

export function QuizStepper({ step, complete = false }: { step: QuizStep; complete?: boolean }) {
  return <ol className={`quiz-stepper${complete ? " is-complete" : ""}`} aria-label="Practice steps">
    {QUIZ_STEPS.map((label, index) => {
      const number = index + 1;
      const done = complete || number < step;
      const current = !complete && number === step;
      return <li key={label} className={done ? "step-done" : current ? "step-current" : "step-future"} aria-current={current ? "step" : undefined}>
        <span className="step-marker" aria-hidden="true">{done ? <Check size={14} strokeWidth={2.8} /> : number}</span>
        <span className="step-label">{label}</span>
        {done && <span className="sr-only"> — completed</span>}
      </li>;
    })}
  </ol>;
}

export function QuizLayout({ scale, basePath, step, title, instruction, children }: {
  scale: string; basePath: string; step: QuizStep; title: string; instruction: string; children: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    try {
      window.sessionStorage.setItem(TAB_STORAGE_KEY, scaleOf(scaleSlug(basePath)).category);
    } catch {
      /* ignore storage errors */
    }
  }, [scale, step, basePath]);
  return <div className="quiz-site">
    <header className="quiz-nav">
      <QuizBrand />
      <div className="quiz-nav-tools">
        <span className="quiz-nav-label">A little practice. A clearer scale.</span>
        <SoundToggle />
      </div>
    </header>
    <main className="quiz-main">
      <div className="quiz-toolbar">
        <Link href={previousPath(basePath, step)} className="quiz-back">
          <ArrowLeft size={17} aria-hidden="true" />{step === 1 ? "Back to Home" : "Previous Question"}
        </Link>
        <span className="scale-pill">{scale}</span>
      </div>
      <QuizStepper step={step} />
      <section className="question-heading" aria-labelledby="question-title">
        <p className="quiz-eyebrow">Question {step} of 3</p>
        <h1 id="question-title" tabIndex={-1} ref={titleRef}>{scale} — {title}</h1>
        <p className="question-instruction">{instruction}</p>
      </section>
      {children}
      <footer className="quiz-footer"><BrandDots /><span>One scale. Three ways to learn.</span>
        <span className="app-version">Version {APP_VERSION} · {APP_RELEASED}</span></footer>
    </main>
  </div>;
}

/** Answer bar under every question.
 *
 *  A right answer is never followed by a timer: the learner sees "Correct!",
 *  reads the explanation and presses the next-step button themselves. */
export function AnswerBar({ ready, submitted, correct, step, hint, wrongMessage, nextLabel = "Next Question", onCheck, onRetry, onNext }: {
  ready: boolean; submitted: boolean; correct: boolean; step: QuizStep;
  hint: string; wrongMessage: string; nextLabel?: string;
  onCheck: () => void; onRetry: () => void; onNext?: () => void;
}) {
  const message = submitted ? (correct ? "Correct!" : wrongMessage) : (ready ? "Ready when you are." : hint);
  let action: ReactNode;
  if (!submitted) {
    action = <button type="button" className="quiz-button quiz-primary" disabled={!ready} aria-describedby="answer-hint" onClick={onCheck}>
      Check Answer <ArrowRight size={18} aria-hidden="true" />
    </button>;
  } else if (correct && onNext) {
    action = <button type="button" className="quiz-button quiz-primary" onClick={onNext}>
      {nextLabel} {step < 3 && <ArrowRight size={18} aria-hidden="true" />}
    </button>;
  } else if (!correct && onRetry) {
    action = <button type="button" className="quiz-button quiz-retry" onClick={onRetry}>
      <RotateCcw size={17} aria-hidden="true" /> Try Again
    </button>;
  } else {
    action = <span className="answer-checked"><Check size={17} aria-hidden="true" /> Answer checked</span>;
  }
  return <div className={`answer-bar${submitted ? (correct ? " answer-correct" : " answer-wrong") : ""}`}>
    <div className="answer-message" id="answer-hint" role="status" aria-live="polite" aria-atomic="true">
      {submitted && <span className="feedback-symbol" aria-hidden="true">{correct ? "✓" : "×"}</span>}
      <p>{message}</p>
    </div>
    {action}
  </div>;
}

/** End-of-practice summary: first-try accuracy, total attempts, next scale. */
export function CompletionDialog({ open, scale, basePath, run, onClose }: {
  open: boolean; scale: string; basePath: string; run: RunResult; onClose?: () => void;
}) {
  const [, navigate] = useLocation();
  const next = nextScale(scaleSlug(basePath));
  const leave = (to: string) => { onClose?.(); navigate(to); };
  return <Dialog open={open} onOpenChange={isOpen => { if (!isOpen) leave("/"); }}>
    <DialogContent className="quiz-completion" showCloseButton={false} onInteractOutside={event => event.preventDefault()}>
      <span className="completion-mark" aria-hidden="true"><Check size={30} strokeWidth={2.4} /></span>
      <p className="quiz-eyebrow">Practice complete</p>
      <DialogTitle>All 3 Questions Complete!</DialogTitle>
      <DialogDescription>You've completed all three questions for {scale}.</DialogDescription>
      <QuizStepper step={3} complete />
      <dl className="completion-stats">
        <div><dt>First-try accuracy</dt><dd>{run.firstTry} / 3</dd></div>
        <div><dt>Total attempts</dt><dd>{run.attempts}</dd></div>
      </dl>
      <div className="completion-actions">
        <button type="button" className="quiz-button quiz-primary" onClick={() => leave(`/${next.slug}/play`)}>
          Next Scale: {next.label} <ArrowRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="quiz-button quiz-secondary" onClick={() => leave("/")}>
          <Home size={17} aria-hidden="true" /> Back to Home
        </button>
        <button type="button" className="quiz-button quiz-secondary" onClick={() => leave(questionPath(basePath, 1))}>
          <RotateCcw size={17} aria-hidden="true" /> Practise Again
        </button>
      </div>
    </DialogContent>
  </Dialog>;
}

export const SCALE_LABELS = SCALE_META;