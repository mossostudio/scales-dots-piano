import { useEffect, useState, type CSSProperties } from "react";
import { useLocation } from "wouter";
import { ArrowUpRight, Check, RotateCcw } from "lucide-react";
import { BrandDots, QuizBrand, SoundToggle } from "@/components/scales/QuizLayout";
import { completedScales, resetCompleted } from "@/components/scales/progress";
import {
  SCALE_CATEGORIES,
  SCALE_META,
  scalesInCategory,
  type ScaleCategory,
} from "@/components/scales/scaleMeta";
import { APP_RELEASED, APP_VERSION } from "@/components/scales/version";

const TAB_STORAGE_KEY = "scales-dots-category-v1";

function readInitialCategory(): ScaleCategory {
  if (typeof window === "undefined") return "major";
  try {
    const saved = window.sessionStorage.getItem(TAB_STORAGE_KEY);
    if (saved === "major" || saved === "harmonic-minor" || saved === "melodic-minor") {
      return saved;
    }
  } catch {
    /* ignore storage errors */
  }
  return "major";
}

export default function Home() {
  const [, navigate] = useLocation();
  const [done, setDone] = useState<string[]>([]);
  const [category, setCategory] = useState<ScaleCategory>(readInitialCategory);

  // read once on mount: the ticks survive a refresh because they live in localStorage
  useEffect(() => setDone(completedScales()), []);

  function selectCategory(next: ScaleCategory) {
    setCategory(next);
    try {
      window.sessionStorage.setItem(TAB_STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
  }

  function reset() {
    resetCompleted();
    setDone([]);
  }

  const activeMeta = SCALE_CATEGORIES.find(c => c.id === category) ?? SCALE_CATEGORIES[0];
  const visibleScales = scalesInCategory(category);
  const doneInCategory = visibleScales.filter(s => done.includes(s.slug)).length;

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
          <p className="home-hero-copy">Get to know all 36 major and minor scales.<br />Read the keys, find the illustration, and choose the fingering.</p>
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
              <span className="home-progress-count">Completed: {doneInCategory} / {visibleScales.length}</span> {activeMeta.heading}
              <span className="home-progress-total"> · Total {done.length} / {SCALE_META.length}</span>
            </p>
          </div>
          {done.length > 0 && <button type="button" className="home-reset" onClick={reset}>
            <RotateCcw size={13} aria-hidden="true" /> Reset Progress
          </button>}
        </div>
        <div className="scale-tabs" role="tablist" aria-label="Scale categories">
          {SCALE_CATEGORIES.map(tab => {
            const tabScales = scalesInCategory(tab.id);
            const tabDone = tabScales.filter(s => done.includes(s.slug)).length;
            const selected = tab.id === category;
            return <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              className={`scale-tab${selected ? " is-active" : ""}`}
              style={{ "--tab-dot": tab.dot } as CSSProperties}
              onClick={() => selectCategory(tab.id)}>
              <span className="scale-tab-dot" aria-hidden="true" />
              <span className="scale-tab-label">{tab.label}</span>
              <span className="scale-tab-count">{tabDone}/{tabScales.length}</span>
            </button>;
          })}
        </div>
        <div
          id={`panel-${category}`}
          role="tabpanel"
          aria-labelledby={`tab-${category}`}
          className="scale-grid">
          {visibleScales.map(scale => {
            const finished = done.includes(scale.slug);
            return <button key={scale.slug} type="button"
              className={`scale-card${finished ? " is-complete" : ""}`}
              style={{ "--scale-dot": scale.dot } as CSSProperties}
              onClick={() => navigate(`/${scale.slug}/play`)}
              aria-label={`Practise ${scale.label}. ${scale.signature}.${finished ? " Completed." : ""}`}>
              <span className="scale-card-dot" aria-hidden="true" />
              <ArrowUpRight size={16} className="scale-card-arrow" aria-hidden="true" />
              <span className="scale-card-name"><strong>{scale.keyName}</strong><span>{scale.quality}</span></span>
              <span className="scale-card-signature">{scale.signature}</span>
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