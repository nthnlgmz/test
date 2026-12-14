import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import Quiz from "../Quiz";
import s from "../quiz.module.css";

const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--qf", display: "swap" });
const home = "/projects/exam-practice-trainer";

const title = "Play — Exam Practice Trainer";
const description = "Pick your sections, then practice basic math, number and word reversal, letter counting, same-word identification, and number patterns.";

export const metadata = {
  title,
  description,
  robots: { index: false, follow: true },   // keep Google on the landing page; this is the app itself
  openGraph: { type: "website", siteName: "Nathaniel Gomez", title, description, url: home + "/play", locale: "en_PH" },
  twitter: { card: "summary_large_image", title, description },
};

// Android Chrome: shrink the page when the keyboard opens, so the quiz stays fully visible above it.
export const viewport = { interactiveWidget: "resizes-content" };

export default function Play() {
  return (
    <div className={`${font.variable} ${s.root}`}>
      <Quiz />
      <footer className={s.footer}>
        © 2025–{new Date().getFullYear()} • Vibe-coded by <Link className={s.link} href="/">Nath</Link> •{" "}
        <Link className={s.link} href={home}>← About this trainer</Link> • <Link className={s.link} href="/#projects">All projects</Link>
      </footer>
    </div>
  );
}
