import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowUpRight, Check, RotateCcw } from "lucide-react";
import { BrandDots, QuizBrand, SoundToggle } from "@/components/scales/QuizLayout";
import { completedScales, resetCompleted } from "@/components/scales/progress";
import { SCALE_META } from "@/components/scales/scaleMeta";
import { APP_RELEASED, APP_VERSION } from "@/components/scales/version";
import type { CSSProperties } from "react";

/** Signature text for each key, keyed by slug. */
const SIGNATURE: Record<string, string> = {
  "c-major": "No sharps or flats",
  "g-major": "1 sharp",
  "d-major": "2 sharps",
  "a-major": "3 sharps",
  "e-major": "4 sharps",
  "b-major": "5 sharps",
  "fsharp-major": "6 sharps",
  "f-major": "1 flat",
  "bb-major": "2 flats",
  "eb-major": "3 flats",
  "ab-major": "4 flats",
  "db-major": "5 flats",
};

const DOT: Record<string, string> = {
  "c-major": "#5BB8D4", "g-major": "#5DB87A", "d-major": "#F5C842", "a-major": "#E8527A",
  "e-major": "#5BB8D4", "b-major": "#5DB87A", "fsharp-major": "#F5C842", "f-major": "#E8527A",
  "bb-major": "#5BB8D4", "eb-major": "#5DB87A", "ab-major": "#F5C842", "db-major": "#E8527A",
};

export default function Home() {
  const [, navigate] = useLocation();
  const [done, setDone] = useState<string[]>([]);

  // read once on mount: the ticks survive a refresh because they live in localStorage
  useEffect(() => setDone(completedScales()), []);

  function reset() {
    resetCompleted();
    setDone([]);
  }

  return <div className="quiz-site">
    <header className="quiz-nav">
      <QuizBrand />
      <div className="quiz-nav-tools">
        <span className="quiz-nav-label">A piano scales learning game</span>
        <SoundToggle />
      </div>
    </header>
    <main className="home-main">
      <section className="home-hero" aria-labelledby="home-title">
        <div>
          <p className="quiz-eyebrow"><BrandDots /> A little practice, every day</p>
          <h1 id="home-title" aria-label="Scales Dots for Piano">Scales D<span className="home-title-dot" aria-hidden="true" />ts<br />for Piano</h1>
          <p className="home-hero-copy">Get to know all 12 major scales.<br />Read the keys, find the illustration, and choose the fingering.</p>
        </div>
        <div className="home-lesson-preview" aria-label="Three questions per scale">
          <div className="lesson-preview-step"><span>01</span><div><h2>Black or white?</h2><p>Identify the piano key for each note.</p></div></div>
          <div className="lesson-preview-step"><span>02</span><div><h2>Pick the illustration</h2><p>Match the scale with its illustration.</p></div></div>
          <div className="lesson-preview-step"><span>03</span><div><h2>Select the fingering</h2><p>Find the right combination for both hands.</p></div></div>
        </div>
      </section>
      <section aria-labelledby="choose-scale-title">
        <div className="home-section-heading">
          <div>
            <h2 id="choose-scale-title">Choose a Scale</h2>
            <p className="home-progress" aria-live="polite">
              <span className="home-progress-count">Completed: {done.length} / 12</span> Major Scales
            </p>
          </div>
          {done.length > 0 && <button type="button" className="home-reset" onClick={reset}>
            <RotateCcw size={13} aria-hidden="true" /> Reset Progress
          </button>}
        </div>
        <div className="scale-grid">
          {SCALE_META.map(scale => {
            const finished = done.includes(scale.slug);
            const display = scale.label.replace(" major", "");
            return <button key={scale.slug} type="button"
              className={`scale-card${finished ? " is-complete" : ""}`}
              style={{ "--scale-dot": DOT[scale.slug] } as CSSProperties}
              onClick={() => navigate(`/${scale.slug}/play`)}
              aria-label={`Practise ${scale.label}. ${SIGNATURE[scale.slug]}.${finished ? " Completed." : ""}`}>
              <span className="scale-card-dot" aria-hidden="true" />
              <ArrowUpRight size={16} className="scale-card-arrow" aria-hidden="true" />
              <span className="scale-card-name"><strong>{display}</strong><span>major</span></span>
              <span className="scale-card-signature">{SIGNATURE[scale.slug]}</span>
              {finished && <span className="scale-card-badge" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>}
            </button>;
          })}
        </div>
        <p className="home-sequence">3 questions per scale · Black/White Keys → Illustration → Fingering</p>
      </section>
      <footer className="quiz-footer"><BrandDots /><span>One scale. Three ways to learn.</span>
        <span className="app-version">Version {APP_VERSION} · {APP_RELEASED}</span></footer>
    </main>
  </div>;
}