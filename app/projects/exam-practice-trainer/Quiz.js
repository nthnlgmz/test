"use client";
import { useEffect, useRef, useState } from "react";
import { SECTIONS, KEYS, make, shuffled, answerText } from "./questions";
import s from "./quiz.module.css";

const COUNTS = [10, 20, 30, 50, 100];
const PAGE = "/projects/exam-practice-trainer";
const LETTERS = "ABCD";

function Para({ text, mark }) {
  if (!mark) return text;
  return text.split(new RegExp(`(${mark})`, "gi")).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

export default function Quiz() {
  const [picked, setPicked] = useState(KEYS);
  const [count, setCount] = useState(20);
  const [examples, setExamples] = useState([]);   // study cards, made after mount so server and browser HTML match
  const [shuffles, setShuffles] = useState(0);
  const [open, setOpen] = useState(false);
  const [z, setZ] = useState(null);               // quiz state
  const [vals, setVals] = useState(["", ""]);
  const [shared, setShared] = useState("");
  const [showBar, setShowBar] = useState(false);
  const timer = useRef(null), modalRef = useRef(null), controlsRef = useRef(null), inputs = useRef([]);

  useEffect(() => { deal(KEYS); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const el = controlsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const dock = showBar && !open;
  useEffect(() => {
    if (!dock) return;
    document.body.style.paddingBottom = "84px";
    return () => { document.body.style.paddingBottom = ""; };
  }, [dock]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const cur = z?.queue[0];
  useEffect(() => {
    if (!open || !z) return;
    if (z.done || cur?.kind === "mc") modalRef.current?.focus();
    else inputs.current[0]?.focus();
  }, [open, cur?.id, z?.done]);

  useEffect(() => { if (open && z?.locked && cur?.kind === "mc") modalRef.current?.focus(); }, [z?.locked]);

  function deal(keys = picked) {
    setExamples(keys.map((k) => { const q = make(k, true); return { k, prompt: q.para || q.prompt, ans: answerText(q), word: q.word }; }));
    setShuffles((x) => x + 1);
  }
  const toggle = (k) => {
    const next = picked.includes(k) ? (picked.length > 1 ? picked.filter((x) => x !== k) : picked) : KEYS.filter((x) => x === k || picked.includes(x));
    setPicked(next); deal(next);
  };

  function start(list) {
    clearTimeout(timer.current);
    const queue = list || shuffled(Array.from({ length: count }, (_, i) => make(picked[i % picked.length])));
    setZ({ queue, total: queue.length, answered: 0, score: 0, res: {}, missed: [], fb: null, locked: false, done: false });
    setVals(["", ""]); setShared(""); setOpen(true);
  }
  function close() { clearTimeout(timer.current); setOpen(false); }

  function advance() {
    setZ((p) => { const queue = p.queue.slice(1); return { ...p, queue, fb: null, locked: false, done: queue.length === 0 }; });
    setVals(["", ""]);
  }
  function grade(choice) {
    if (!z || z.locked || z.done) return;
    const q = cur;
    let ok;
    if (q.kind === "mc") ok = choice === q.ans;
    else { if (vals.slice(0, q.fields).some((v) => v.trim() === "")) return; ok = q.ans.every((a, i) => Number(vals[i]) === a); }
    const row = z.res[q.s] || { c: 0, t: 0 };
    setZ({
      ...z, answered: z.answered + 1, score: z.score + (ok ? 1 : 0), locked: true,
      res: { ...z.res, [q.s]: { c: row.c + (ok ? 1 : 0), t: row.t + 1 } },
      missed: ok ? z.missed : [...z.missed, q.s],
      fb: { ok, choice },
    });
    if (ok) timer.current = setTimeout(advance, 650);
  }
  function skip() {
    if (!z || z.locked || z.done || z.queue.length < 2) return;
    setZ({ ...z, queue: [...z.queue.slice(1), cur], fb: null });   // to the back of the line
    setVals(["", ""]);
  }
  async function share() {
    const url = location.origin + PAGE;
    const text = `I scored ${z.score}/${z.total} on the Exam Practice Trainer 📝 Come practice and see if you can beat me!`;
    try {
      if (navigator.share) await navigator.share({ title: "Exam Practice Trainer", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); setShared("Copied! Paste it anywhere to challenge a friend."); }
    } catch (e) {
      if (e && e.name === "AbortError") return;
      setShared("Couldn’t share from here. Copy the link from your browser instead.");
    }
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (!z || z.done) return;
    if (z.locked && e.key === "Enter" && z.fb && !z.fb.ok) { e.preventDefault(); advance(); return; }
    if (cur?.kind === "mc" && !z.locked) {
      const i = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
      if (i >= 0 && cur.opts[i]) { e.preventDefault(); grade(cur.opts[i]); }
    }
  }
  function onField(e, i) {
    if (e.key !== "Enter") return;
    e.preventDefault(); e.stopPropagation();
    if (z.locked) { if (!z.fb.ok) advance(); return; }
    if (i < cur.fields - 1) inputs.current[i + 1]?.focus(); else grade();
  }

  const missedSecs = z?.done ? [...new Set(z.missed)] : [];
  const status = `${picked.length} section${picked.length > 1 ? "s" : ""} selected, ${count} questions`;

  return (
    <>
      <main className={`${s.container} ${open ? s.quizOpen : ""}`}>
        <header className={s.header}>
          <div>
            <h1 className={s.title}>Exam Practice Trainer</h1>
            <p className={s.subtitle}>
              Pick the sections you want to drill, then get quizzed. Each card shows a sample from that section, in its own colour. Shuffle for new samples.
            </p>
          </div>
          <div className={s.controls} ref={controlsRef}>
            <button className={s.btn} type="button" onClick={() => deal()} title="Show new samples">Shuffle</button>
            <button className={`${s.btn} ${s.go}`} type="button" onClick={() => start()}>Start quiz</button>
          </div>
        </header>

        <section className={s.settings} aria-label="Quiz settings">
          <fieldset className={s.group}>
            <legend className={s.legend}>Questions</legend>
            <div className={s.opts}>
              {COUNTS.map((n) => (
                <button key={n} type="button" className={`${s.opt} ${count === n ? s.on : ""}`} aria-pressed={count === n} onClick={() => setCount(n)}>{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset className={`${s.group} ${s.groupWide}`}>
            <legend className={s.legend}>Sections</legend>
            <div className={s.opts}>
              {KEYS.map((k) => (
                <button key={k} type="button" className={`${s.opt} ${s.secopt} ${picked.includes(k) ? s.on : ""}`} style={{ "--c": SECTIONS[k].color }} aria-pressed={picked.includes(k)} onClick={() => toggle(k)}>
                  {SECTIONS[k].name}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <p className={s.status} aria-live="polite"><span>{status}</span></p>

        <div className={s.deck} aria-live="polite">
          {examples.map((x, i) => (
            <article className={s.card} key={shuffles + x.k} style={{ "--c": SECTIONS[x.k].color, "--i": i }}>
              <span className={s.num}>Sample</span>
              <div className={`${s.ex} ${x.word ? s.exw : ""}`}>{x.prompt}</div>
              <div className={s.name}>→ {x.ans}</div>
              <span className={s.cat}>{SECTIONS[x.k].name}</span>
            </article>
          ))}
        </div>
      </main>

      {dock && (
        <div className={s.dock} role="toolbar" aria-label="Quiz actions">
          <button className={s.btn} type="button" onClick={() => deal()}>Shuffle</button>
          <button className={`${s.btn} ${s.go}`} type="button" onClick={() => start()}>Start quiz</button>
        </div>
      )}

      {open && z && (
        <div className={s.overlay} onContextMenu={(e) => e.preventDefault()}>
          <div className={s.modal} role="dialog" aria-modal="true" aria-label="Quiz" tabIndex={-1} ref={modalRef} onKeyDown={onKey}
            onClick={(e) => { if (e.target.closest("button") && cur?.kind === "mc") modalRef.current?.focus(); }}>
            <div className={s.mh}>
              <div className={s.stats}>
                <span className={s.pill} aria-label={`${z.answered} of ${z.total} answered`}>{z.answered} / {z.total}</span>
                <span className={`${s.pill} ${s.lime}`}>Score: {z.score}</span>
              </div>
              <button className={`${s.btn} ${s.small}`} type="button" onClick={close}>Close</button>
            </div>

            {!z.done && cur && (
              <div className={s.mb}>
                <span className={s.pill} style={{ background: SECTIONS[cur.s].color }}>{SECTIONS[cur.s].name}</span>
                <p className={s.ask} style={{ marginTop: 10 }}>{cur.ask}</p>
                {cur.para && <p className={s.para}><Para text={cur.para} mark={z.locked ? cur.letter : null} /></p>}
                {cur.prompt && <p className={`${s.prompt} ${cur.word ? s.word : ""}`}>{cur.prompt}</p>}

                {cur.kind === "mc" ? (
                  <div className={s.choices}>
                    {cur.opts.map((o, i) => {
                      const state = z.locked ? (o === cur.ans ? s.right : o === z.fb.choice ? s.wrong : "") : "";
                      return (
                        <button key={o} type="button" disabled={z.locked} className={`${s.choice} ${state}`} onClick={() => grade(o)}>
                          <span className={s.letter}>{LETTERS[i]}</span>{o}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={s.fields}>
                    {Array.from({ length: cur.fields }, (_, i) => (
                      <div key={i}>
                        <label className={s.sr} htmlFor={`a${i}`}>{cur.fields > 1 ? `Blank ${i + 1}` : "Your answer"}</label>
                        <input
                          id={`a${i}`} ref={(el) => (inputs.current[i] = el)} className={s.input} type="text" inputMode="numeric" pattern="[0-9]*"
                          value={vals[i]} readOnly={z.locked} onChange={(e) => setVals(vals.map((v, j) => (j === i ? e.target.value : v)))}
                          onKeyDown={(e) => onField(e, i)} placeholder={cur.fields > 1 ? `Blank ${i + 1}` : "Type a number"}
                          autoComplete="off" spellCheck={false} enterKeyHint={i < cur.fields - 1 ? "next" : "go"}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {z.fb && (
                  <div className={s.fb} role="status">
                    <span className={`${s.pill} ${z.fb.ok ? s.good : s.bad}`}>{z.fb.ok ? "✔ Correct!" : `✘ Answer: ${answerText(cur)}`}</span>
                    {!z.fb.ok && <><p className={s.note2}>{cur.ex}</p><p className={s.hint}>Tip: {SECTIONS[cur.s].tip}</p></>}
                  </div>
                )}

                <div className={s.actions}>
                  {z.fb && !z.fb.ok ? (
                    <button className={`${s.btn} ${s.go}`} type="button" onClick={advance}>{z.queue.length > 1 ? "Next" : "See results"}</button>
                  ) : (
                    <>
                      <button className={s.btn} type="button" onClick={skip} disabled={z.queue.length < 2 || z.locked} title="Move this question to the end">Skip</button>
                      {cur.kind === "in" && <button className={`${s.btn} ${s.go}`} type="button" onClick={() => grade()} disabled={z.locked}>Submit</button>}
                    </>
                  )}
                </div>
              </div>
            )}

            {z.done && (
              <div className={s.mb}>
                <p className={s.score}>{z.score}/{z.total}</p>
                <p className={s.note2}>{Math.round((z.score / z.total) * 100)}% correct. Here is how each section went:</p>
                <ul className={s.res}>
                  {Object.keys(z.res).map((k) => (
                    <li className={s.resrow} key={k} style={{ "--c": SECTIONS[k].color }}><span>{SECTIONS[k].name}</span><span>{z.res[k].c}/{z.res[k].t}</span></li>
                  ))}
                </ul>
                <div className={s.shareRow}>
                  {missedSecs.length > 0 && (
                    <button className={`${s.btn} ${s.go}`} type="button" onClick={() => start(shuffled(z.missed.map((k) => make(k))))}>Practice {z.missed.length} missed</button>
                  )}
                  <button className={`${s.btn} ${s.share}`} type="button" onClick={share}>Share my score</button>
                  <p className={s.muted} role="status">{shared}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
             }
             
