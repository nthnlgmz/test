import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { SECTIONS, KEYS } from "./questions";
import q from "./quiz.module.css";
import l from "./landing.module.css";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--qf", display: "swap" });
const path = "/projects/exam-practice-trainer";
const play = path + "/play";
const ogTitle = "Exam Practice Trainer — Practice Pre-Employment Test Questions";
const title = "Exam Practice Trainer — Math, Reversal, Letter Counting & Number Patterns";
const description =
  "Free practice quiz for common pre-employment exams: basic math, number and word reversal, letter counting, same-word identification, and number patterns. Skip a question and answer it later.";

export const metadata = {
  title,
  description,
  keywords: ["Exam Practice", "Pre-employment Test", "Aptitude Test", "Number Pattern", "Word Reversal", "Letter Counting", "Basic Math Quiz"],
  alternates: { canonical: path },
  openGraph: { type: "website", siteName: "Nathaniel Gomez", title: ogTitle, description, url: path, locale: "en_PH" },
  twitter: { card: "summary_large_image", title: ogTitle, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Exam Practice Trainer",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  description: "Practice quiz for pre-employment exams with six question types and a skip-and-answer-later flow.",
  author: { "@type": "Person", name: "Nathaniel Gomez", url: "https://engrnathanielgomez.vercel.app/" },
};

// Static preview cards (the real quiz generates fresh questions every time).
const preview = [
  { k: "numrev", ex: "12345", ans: "54321", word: true },
  { k: "wordrev", ex: "TAIWAN", ans: "NAWIAT", word: true },
  { k: "seq", ex: "4, 8, 16, ___, 64", ans: "32" },
];
const tilt = [-3, 2, -2];

const steps = [
  ["Pick your sections", "Choose 10, 20, 30, or 50 questions and the sections you want to drill. Each card shows a sample from its section."],
  ["Answer each question", "Tap an option or type a number, and see right away if you were correct. A wrong answer shows the right one and a tip."],
  ["Skip and come back", "Stuck on one? Skip it. It moves to the back of the line, so you still answer every question."],
];

const features = [
  ["6 question types", "Basic math, number reversal, letter counting, same word, word reversal, and number patterns.", "#ffd93d"],
  ["Fresh every time", "Questions are generated on the spot, so you never memorize the answers.", "#b6f04c"],
  ["Tips that stick", "Every section has a short tip, and missed questions are explained.", "#4dd4f0"],
  ["Built for phones", "Big buttons and a full-screen quiz, so it works well on a small screen. No sign-up needed.", "#ff6b9d"],
];

export default function Landing() {
  return (
    <div className={`${font.variable} ${l.root}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className={l.nav}>
        <div className={l.navin}>
          <span className={l.brand}>Exam Practice Trainer</span>
          <Link className={`${l.btn} ${l.go} ${l.small}`} href={play}>Start practicing</Link>
        </div>
      </header>

      <main>
        <section className={`${l.wrap} ${l.hero}`} aria-labelledby="h-hero">
          <div>
            <span className={l.tag}>A web app for practicing job exams</span>
            <h1 id="h-hero" className={l.headline}>Pick your sections. Then get quizzed on them.</h1>
            <p className={l.lead}>
              Choose how many questions to practice, then drill math, reversals, letter counting, and number patterns until they feel easy.
            </p>
            <div className={l.ctas}>
              <Link className={`${l.btn} ${l.go} ${l.big}`} href={play}>Start practicing →</Link>
              <a className={`${l.btn} ${l.big}`} href="#how">How it works</a>
            </div>
          </div>

          <div className={l.preview} aria-hidden="true">
            {preview.map((p, i) => (
              <article key={p.k} className={q.card} style={{ "--c": SECTIONS[p.k].color, "--i": i, "--r": `${tilt[i]}deg`, "--y": `${i === 1 ? 16 : 0}px` }}>
                <span className={q.num}>Sample</span>
                <div className={`${q.ex} ${p.word ? q.exw : ""}`}>{p.ex}</div>
                <div className={q.name}>→ {p.ans}</div>
                <span className={q.cat}>{SECTIONS[p.k].name}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className={l.band} aria-labelledby="h-how">
          <div className={`${l.wrap} ${l.sec}`}>
            <h2 id="h-how" className={l.h2}>How it works</h2>
            <ol className={l.steps}>
              {steps.map(([t, d], i) => (
                <li className={l.step} key={t}>
                  <span className={l.n}>{i + 1}</span>
                  <h3 className={l.t}>{t}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${l.wrap} ${l.sec}`} aria-labelledby="h-feat">
          <h2 id="h-feat" className={l.h2}>What’s inside</h2>
          <ul className={l.feats}>
            {features.map(([t, d, c]) => (
              <li className={l.feat} key={t} style={{ "--c": c }}>
                <h3 className={l.t}>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={l.band} aria-labelledby="h-cat">
          <div className={`${l.wrap} ${l.sec}`}>
            <h2 id="h-cat" className={l.h2}>Every section, color-coded</h2>
            <ul className={l.chips}>
              {KEYS.map((k) => (
                <li className={l.chip} key={k} style={{ background: SECTIONS[k].color }}>{SECTIONS[k].name}</li>
              ))}
            </ul>
            <p className={l.note}>Each card and question shows its section in the same color, so you always know what you are practicing.</p>
          </div>
        </section>

        <section className={`${l.wrap} ${l.ctawrap}`} aria-labelledby="h-go">
          <div className={l.cta}>
            <h2 id="h-go" className={l.h2}>Shuffle. Quiz. Repeat.</h2>
            <Link className={`${l.btn} ${l.go} ${l.big}`} href={play}>Start practicing →</Link>
          </div>
        </section>
      </main>

      <footer className={l.footer}>
        © 2025–{new Date().getFullYear()} • Vibe-coded by <Link className={l.link} href="/">Nath</Link> • <Link className={l.link} href="/#projects">← All projects</Link>
      </footer>
    </div>
  );
}
