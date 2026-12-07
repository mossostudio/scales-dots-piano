import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Check, X, MoveHorizontal, RotateCcw } from "lucide-react";
import { AnswerBar, CompletionDialog, QuizLayout } from "./QuizLayout";
import { playNote, playScale, unlockAudio } from "./audio";
import { FINGERING_NOTES, ILLUSTRATION_NOTES } from "./explanations";
import { FINGERING_NOTES_ZH, ILLUSTRATION_NOTES_ZH } from "./explanationsZh";
import { formatScaleName, useLang } from "./i18n";
import { SCALE_MEDIA, SCALE_PITCH, scaleSlug } from "./scaleMedia";
import { nextScale, scaleOf } from "./scaleMeta";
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
  const { lang } = useLang();
  const zh = lang === "zh";
  const slug = scaleSlug(basePath);
  const displayScale = zh ? formatScaleName(scaleOf(slug), "zh") : scale;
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
  const selectedCount = selections.filter(value => value !== null).length;

  return <QuizLayout scale={scale} basePath={basePath} step={1}
    title={zh ? "黑鍵還是白鍵？" : "Black or White?"}
    instruction={zh
      ? "點擊每個音符循環切換：? → 白鍵 → 黑鍵 → ?。"
      : "Tap or click each note to cycle: ? → White key → Black key → ?."}>
    <section className="score-panel" aria-label={zh ? "互動音階樂譜" : "Interactive scale score"}>
      <div className="score-panel-top">
        <span>{zh ? "看譜辨音，選出對應琴鍵。" : "Read the notes. Choose the keys."}</span>
        <span>{zh ? `已選 ${selectedCount} / ${notes.length}` : `${selectedCount} / ${notes.length} selected`}</span>
      </div>
      <div className="score-scroll" tabIndex={0} aria-label={zh ? "音階樂譜。於較窄螢幕上可左右滑動查看全部音符。" : "Scale score. On a small screen, scroll horizontally to see all notes."}>
        <ScoreFrame src={image} alt={zh ? `${displayScale} 音階樂譜` : `${displayScale} scale score`} className={`score-sheet-notes${wide ? " is-wide" : ""}`}>
          {dots.map((dot, index) => {
            const note = notes[index];
            const selected = selections[index];
            const isWrong = submitted && wrong.includes(index);
            const isPlaying = playingIndex === index;
            const state = selected === null ? "unset" : selected ? "black" : "white";
            const label = selected === null ? "?" : selected ? (zh ? "黑" : "B") : (zh ? "白" : "W");
            const lockedOut = submitted && !isWrong;
            const accidentalDesc = note?.accidental ? ` (${note.accidental})` : "";
            const enharmonicDesc = note?.enharmonic
              ? (zh ? `，同音異名 ${note.enharmonic}` : `, spelled ${note.enharmonic}`)
              : "";
            const aria = zh
              ? `第 ${index + 1} 個音符${accidentalDesc}${enharmonicDesc}：${selected === null ? "未選擇" : selected ? "黑鍵" : "白鍵"}${submitted ? isWrong ? "，錯誤" : "，正確" : "。點擊切換"}`
              : `Note ${index + 1}${accidentalDesc}${enharmonicDesc}: ${selected === null ? "not selected" : selected ? "black key" : "white key"}${submitted ? isWrong ? ", incorrect" : ", correct" : ". Activate to change"}`;
            return <button key={index} type="button"
              className={`note-dot note-${state}${submitted ? isWrong ? " note-incorrect" : " note-correct" : ""}${isPlaying ? " is-playing" : ""}`}
              style={{ left: `${dot.xPct}%`, top: `${dot.yPct}%`, width: `${dot.rPct * 2.3}%` }}
              aria-label={aria}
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
      <p className={`score-scroll-hint${wide ? " is-wide-hint" : ""}`}>
        <MoveHorizontal size={16} aria-hidden="true" />{" "}
        {zh ? `左右滑動以查看全部 ${notes.length} 個音符。` : `Scroll sideways to see all ${notes.length} notes.`}
      </p>
    </section>
    <div className="key-legend" aria-label={zh ? "琴鍵圖例" : "Key selection legend"}>
      <span><i className="legend-unset">?</i> {zh ? "未選擇" : "Not selected"}</span>
      <span><i className="legend-white">{zh ? "白" : "W"}</i> {zh ? "白鍵" : "White key"}</span>
      <span><i className="legend-black">{zh ? "黑" : "B"}</i> {zh ? "黑鍵" : "Black key"}</span>
    </div>
    <AnswerBar ready={ready} submitted={submitted} correct={correct} step={1}
      hint={zh ? `請先為全部 ${notes.length} 個音符選擇黑白鍵。` : `Select all ${notes.length} notes to check your answer.`}
      wrongMessage={zh ? "還差一點點。已標示出需要修改的音符，其餘都已經答對了。" : "Not quite. The highlighted notes are the ones to change — the rest are already right."}
      nextLabel={zh ? "下一題" : "Next Question"}
      onCheck={check} onRetry={retry} onNext={() => navigate(questionPath(basePath, 2))} />
  </QuizLayout>;
}

/* ------------------------------------------------------------------ *
 * Question 2 — Pick the Illustration
 * ------------------------------------------------------------------ */
export function IllustrationQuestion({ scale, basePath, options: source }: PageProps & { options: IllustrationOption[] }) {
  const [, navigate] = useLocation();
  const { lang } = useLang();
  const zh = lang === "zh";
  const slug = scaleSlug(basePath);
  const displayScale = zh ? formatScaleName(scaleOf(slug), "zh") : scale;
  const choice = useSingleChoice(source);
  const explanation = zh ? (ILLUSTRATION_NOTES_ZH[slug] ?? ILLUSTRATION_NOTES[slug]) : ILLUSTRATION_NOTES[slug];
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
    ? (zh
      ? `哪一張插圖屬於 ${displayScale}（下行鍵位組合）？請從四張圖片中選出正確答案。`
      : `Which illustration belongs to ${displayScale} (descending key set)? Select one of the four images.`)
    : (zh
      ? `哪一張插圖屬於 ${displayScale}？請從四張圖片中選出正確答案。`
      : `Which illustration belongs to ${displayScale}? Select one of the four images.`);

  return <QuizLayout scale={scale} basePath={basePath} step={2}
    title={zh ? "配對插圖" : "Pick the Illustration"}
    instruction={instruction}>
    <div className="illustration-options" role="group" aria-label={zh ? "插圖選項" : "Illustration options"}>
      {choice.options.map((option, index) => {
        const selected = choice.selected === option.id;
        const showRight = choice.correct || choice.showAnswer;
        const right = showRight && option.isCorrect;
        const wrong = choice.revealed && selected && !option.isCorrect;
        const firstMiss = choice.submitted && !choice.correct && !choice.showAnswer && selected;
        return <button key={option.id} type="button"
          className={`quiz-choice illustration-card${selected ? " is-selected" : ""}${right ? " is-right" : ""}${(wrong || firstMiss) ? " is-wrong" : ""}`}
          aria-label={zh
            ? `插圖選項 ${index + 1}${right ? "，正確答案" : wrong || firstMiss ? "，錯誤" : ""}`
            : `Illustration option ${index + 1}${right ? ", correct answer" : wrong || firstMiss ? ", incorrect" : ""}`}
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
      <p className="explanation-label">
        {choice.correct
          ? (zh ? "為什麼是這張圖" : "Why this one")
          : (zh ? "正確插圖解析" : "The correct illustration")}
      </p>
      <p>{explanation}</p>
    </aside>}
    {choice.submitted && !choice.correct && !choice.showAnswer
      ? <div className="answer-bar answer-wrong">
        <div className="answer-message" role="status" aria-live="polite">
          <span className="feedback-symbol" aria-hidden="true">×</span>
          <p>{zh ? "這張插圖屬於其他音階。再仔細看看，你還有一次機會。" : "That illustration belongs to another scale. Look again — you have one more try."}</p>
        </div>
        <button type="button" className="quiz-button quiz-retry" onClick={choice.retry}>
          <RotateCcw size={17} aria-hidden="true" /> {zh ? "再試一次" : "Try Again"}
        </button>
      </div>
      : choice.showAnswer && !choice.correct
        ? <div className="answer-bar answer-wrong">
          <div className="answer-message" role="status" aria-live="polite">
            <span className="feedback-symbol" aria-hidden="true">×</span>
            <p>{zh ? "這張插圖屬於其他音階，正確答案已以綠色標示。" : "That illustration belongs to another scale. The correct one is marked in green."}</p>
          </div>
          <button type="button" className="quiz-button quiz-primary" onClick={() => navigate(questionPath(basePath, 3))}>
            {zh ? "下一題" : "Next Question"} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
        : <AnswerBar ready={choice.selected !== null} submitted={choice.submitted} correct={choice.correct}
          step={2}
          hint={zh ? "請先選擇一張插圖再檢查答案。" : "Select an illustration to check your answer."}
          wrongMessage={zh ? "這張插圖屬於其他音階。" : "That illustration belongs to another scale."}
          nextLabel={zh ? "下一題" : "Next Question"}
          onCheck={choice.check} onRetry={() => { choice.reveal(); }} onNext={() => navigate(questionPath(basePath, 3))} />}
  </QuizLayout>;
}

function IllustrationImage({ src, index }: { src: string; index: number }) {
  const { lang } = useLang();
  const ready = useImageReady(src);
  return <>
    <span className={`score-skeleton${ready ? " is-hidden" : ""}`} aria-hidden="true" />
    <img src={src} alt={lang === "zh" ? `插圖選項 ${index + 1}` : `Illustration option ${index + 1}`} draggable={false} decoding="async"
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
  const { lang } = useLang();
  const zh = lang === "zh";
  const slug = scaleSlug(basePath);
  const displayScale = zh ? formatScaleName(scaleOf(slug), "zh") : scale;
  const choice = useSingleChoice(source);
  const [complete, setComplete] = useState(false);
  const [run, setRun] = useState<RunResult>(() => readRun(slug));
  const note = zh ? (FINGERING_NOTES_ZH[slug] ?? FINGERING_NOTES[slug]) : FINGERING_NOTES[slug];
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
    ? (zh
      ? `哪一組上行（1 個八度）雙手指法適用於 ${displayScale}？請選出正確答案。`
      : `Which ascending (1 octave) fingering combination is correct for ${displayScale}? Select one answer.`)
    : (zh
      ? `哪一組雙手指法適用於 ${displayScale}？請選出正確答案。`
      : `Which fingering combination is correct for ${displayScale}? Select one answer.`);

  return <QuizLayout scale={scale} basePath={basePath} step={3}
    title={zh ? "選擇雙手指法" : "Select the Fingering"}
    instruction={instruction}>
    <section className="fingering-score-panel" aria-label={zh ? "隱藏指法數字的音階譜" : "Scale score with the finger numbers left blank"}>
      {isMelodic && <div className="fingering-panel-top">
        <span>{zh ? "上行（1 個八度）" : "Ascending (1 octave)"}</span>
        <span>{zh ? "雙手合奏" : "Right & Left Hand"}</span>
      </div>}
      <ScoreFrame src={image} alt={zh ? `${displayScale} 隱藏指法的音階圖` : `${displayScale} fingering score with the finger numbers left blank`}>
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
            aria-label={zh ? `同音異名 ${tag.label}` : `Enharmonic spelling ${tag.label}`}>
            {tag.label}
          </span>;
        })}
      </ScoreFrame>
    </section>
    <div className="fingering-options" role="group" aria-label={zh ? "指法選項" : "Fingering options"}>
      {choice.options.map((option, index) => {
        const selected = choice.selected === option.id;
        const showRight = choice.correct || choice.showAnswer;
        const right = showRight && option.isCorrect;
        const wrong = choice.revealed && selected && !option.isCorrect;
        const firstMiss = choice.submitted && !choice.correct && !choice.showAnswer && selected;
        const letter = String.fromCharCode(65 + index);
        const statusText = right
          ? (zh ? "正確答案" : "Correct answer")
          : firstMiss
            ? (zh ? "不是這組" : "Not this one")
            : selected
              ? (zh ? "已選擇" : "Selected")
              : (zh ? "指法選項" : "Fingering option");
        return <button key={option.id} type="button"
          className={`quiz-choice fingering-card${selected ? " is-selected" : ""}${right ? " is-right" : ""}${(wrong || firstMiss) ? " is-wrong" : ""}`}
          aria-label={zh
            ? `指法選項 ${letter}。右手：${option.rh.join("、")}。左手：${option.lh.join("、")}${right ? "。正確答案" : wrong || firstMiss ? "。錯誤" : ""}`
            : `Fingering option ${letter}. Right hand: ${option.rh.join(", ")}. Left hand: ${option.lh.join(", ")}${right ? ". Correct answer" : wrong || firstMiss ? ". Incorrect" : ""}`}
          aria-pressed={selected} aria-disabled={choice.correct || choice.showAnswer}
          onClick={() => { unlockAudio(); choice.select(option.id); }}>
          <div className="fingering-card-top">
            <span className="option-letter" aria-hidden="true">{letter}</span>
            <span>{statusText}</span>
            {(selected || right) && <span className="fingering-card-check" aria-hidden="true">
              {(wrong || firstMiss) ? <X size={17} /> : <Check size={17} />}
            </span>}
          </div>
          <div className="hand-row"><span className="hand-label">{zh ? "右手 (RH)" : "Right Hand (RH)"}</span>
            <span className="finger-digits" aria-hidden="true">{option.rh.map((digit, i) => <span key={i}>{digit}</span>)}</span></div>
          <div className="hand-row"><span className="hand-label">{zh ? "左手 (LH)" : "Left Hand (LH)"}</span>
            <span className="finger-digits" aria-hidden="true">{option.lh.map((digit, i) => <span key={i}>{digit}</span>)}</span></div>
        </button>;
      })}
    </div>
    {finished && note && <aside className="explanation-card" aria-live="polite">
      <p className="explanation-label">
        {choice.correct
          ? (zh ? "指法重點" : "Fingering point")
          : (zh ? "正確指法解析" : "The correct fingering")}
      </p>
      <p>{note}</p>
    </aside>}
    {choice.submitted && !choice.correct && !choice.showAnswer
      ? <div className="answer-bar answer-wrong">
        <div className="answer-message" role="status" aria-live="polite">
          <span className="feedback-symbol" aria-hidden="true">×</span>
          <p>{zh ? "不是這組。再核對一次上下兩行指法，你還有一次機會。" : "Not this one. Read the two rows again — you have one more try."}</p>
        </div>
        <button type="button" className="quiz-button quiz-retry" onClick={choice.retry}>
          <RotateCcw size={17} aria-hidden="true" /> {zh ? "再試一次" : "Try Again"}
        </button>
      </div>
      : choice.showAnswer && !choice.correct
        ? <div className="answer-bar answer-wrong">
          <div className="answer-message" role="status" aria-live="polite">
            <span className="feedback-symbol" aria-hidden="true">×</span>
            <p>{zh ? "不是這組，正確指法已以綠色標示。" : "Not this one. The correct fingering is marked in green."}</p>
          </div>
          <button type="button" className="quiz-button quiz-primary" onClick={finish}>
            {zh ? "完成" : "Finish"}
          </button>
        </div>
        : <AnswerBar ready={choice.selected !== null} submitted={choice.submitted} correct={choice.correct}
          step={3}
          hint={zh ? "請先選擇一組指法再檢查答案。" : "Select a fingering option to check your answer."}
          wrongMessage={zh ? "不是這組。" : "Not this one."}
          nextLabel={zh ? "完成" : "Finish"}
          onCheck={choice.check} onRetry={() => { choice.reveal(); }} onNext={finish} />}
    <CompletionDialog open={complete} scale={scale} basePath={basePath} run={run} onClose={() => setComplete(false)} />
  </QuizLayout>;
}
