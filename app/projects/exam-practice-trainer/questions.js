// Question generators for the exam practice trainer. Plain JS, no React, so it is easy to test.
export const SECTIONS = {
  math:    { name: "Basic math",       color: "#ffd93d", desc: "Order of operations, quick multiplication and sums.", tip: "Review addition, subtraction, multiplication, division, and PEMDAS/BODMAS." },
  numrev:  { name: "Number reversal",  color: "#4dd4f0", desc: "Pick the number written backwards.",                  tip: "Basahin nang mabuti at huwag magmadali." },
  letters: { name: "Letter counting",  color: "#ff9f5a", desc: "Count S/s or J/j in a paragraph.",                    tip: "Dahan-dahanin ang pagbasa at gumamit ng daliri bilang guide kung kailangan." },
  same:    { name: "Same word",        color: "#b6f04c", desc: "Find the exact copy of the word.",                    tip: "Minsan isang letra lang ang pinagkaiba." },
  wordrev: { name: "Word reversal",    color: "#ff6b9d", desc: "Pick the word spelled backwards.",                    tip: "Isa-isahin ang bawat letra." },
  seq:     { name: "Number patterns",  color: "#c9a7ff", desc: "Fill in the missing numbers.",                        tip: "Review odd numbers, even numbers, multiplication patterns, and arithmetic sequences." },
};
export const KEYS = Object.keys(SECTIONS);

// Uses the browser's crypto source when there is one, otherwise Math.random.
const rnd = () => (globalThis.crypto?.getRandomValues ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 : Math.random());
const R = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
const pick = (a) => a[R(0, a.length - 1)];
export const shuffled = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const WORDS = ["SAILING","TAIWAN","MANILA","FACTORY","MACHINE","PACKAGE","SUPPLIER","BATTERY","CONTRACT","OPERATOR","SHIFTING","QUALITY","PRODUCT","SAFETY","WORKER","LICENSE","DORMITORY","AIRPORT","PASSPORT","TRAINING","HOSPITAL","KITCHEN","MONITOR","CAPTAIN","HARBOR","BALANCE","CENTRAL","SILVER","PROCESS","PROJECT","JOURNEY","JASMINE","LANTERN","GARMENT","PLASTIC","SPECIAL","RELIABLE","PATIENT","DELIVERY","INSPECT"];
const POOL = "the jeepney stops near a small school and many students sing songs while jose enjoys fresh juice at the stall just past the market street her job is to inspect each package before it leaves the station june and july are busy months so every worker joins the shift with a jacket the major project needs justice speed and simple steps a quick jump over the stones is a joyful sight sister said such a story is just a lesson".split(" ");

const swapAdj = (w) => { const a = w.split(""), i = R(0, a.length - 2); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(""); };
const mutate = (w) => {
  const a = w.split(""), i = R(0, a.length - 2), t = R(0, 3);
  if (t === 0) a.splice(i, 1);
  else if (t === 1) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  else if (t === 2) a[i] = pick([..."AEIOURSTLNM"].filter((x) => x !== a[i]));
  else a.splice(i, 0, a[i]);
  return a.join("");
};
// Collect n distinct strings made by f() that differ from `not`.
function distinct(n, f, not, seed = []) {
  const set = new Set(seed);
  for (let g = 0; set.size < n + seed.length && g < 400; g++) { const v = f(); if (v !== not) set.add(v); }
  return [...set];
}

let uid = 0;
const mc = (s, ask, prompt, opts, ans, ex, word) => ({ id: ++uid, s, kind: "mc", ask, prompt, opts: shuffled(opts), ans, ex, word });
const typed = (s, ask, prompt, ans, ex, extra = {}) => ({ id: ++uid, s, kind: "in", ask, prompt, ans, fields: ans.length, ex, ...extra });

const GEN = {
  math() {
    const t = R(0, 5);
    if (t <= 3) {
      // Random expression: 2-4 terms joined by random + or -, each term a random chain of numbers with x or / (exact division).
      let txt, v;
      do {
        const nTerms = R(2, 4), parts = []; v = 0; let evalSteps = [];
        for (let i = 0; i < nTerms; i++) {
          let val = R(2, i === 0 ? 99 : 60), str = String(val);
          if (R(0, 9) < 6) {                       // make this term a x / / chain
            val = R(2, 20); str = String(val);
            for (let c = R(0, 3) === 0 ? 2 : 1; c > 0; c--) {
              const divs = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((d) => val % d === 0 && d < val);
              if (divs.length && R(0, 2) === 0) { const d = pick(divs); val /= d; str += ` ÷ ${d}`; }
              else { const m = R(2, val > 30 ? 5 : 12); val *= m; str += ` × ${m}`; }
            }
          }
          const sign = i === 0 ? 1 : pick([1, -1]);
          v += sign * val;
          parts.push(i === 0 ? str : `${sign > 0 ? "+" : "-"} ${str}`);
        }
        txt = parts.join(" ");
      } while (v < 1 || v > 1500 || !/[×÷]/.test(txt) === (R(0, 9) < 7));
      return typed("math", "Solve it.", `${txt} = ?`, [v], "Do × and ÷ first, then + and − from left to right.");
    }
    if (t === 4) {
      const n = R(11, 49), m = pick([99, 98, 101, 999]);
      const how = m === 101 ? `${n} × (100 + 1) = ${n * 100} + ${n}` : m === 999 ? `${n} × (1000 − 1) = ${n * 1000} − ${n}` : `${n} × (100 − ${100 - m}) = ${n * 100} − ${n * (100 - m)}`;
      return typed("math", "Solve it.", `${n} × ${m} = ?`, [n * m], `Shortcut: ${how} = ${n * m}.`);
    }
    const a = R(21, 99), b = R(21, 99), sub = R(0, 1) === 1 && a > b;
    return typed("math", "Solve it.", `${a} ${sub ? "-" : "+"} ${b} = ?`, [sub ? a - b : a + b], "Do the tens first, then the ones.");
  },
  numrev() {
    const d = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, R(4, 5)).join(""), c = [...d].reverse().join("");
    const opts = [c, ...distinct(3, () => swapAdj(c), c, [d]).filter((x) => x !== c)];
    return mc("numrev", "Reverse the number.", d, opts.slice(0, 4), c, `Read ${d} from the last digit: ${c}.`, true);
  },
  same() {
    const w = pick(WORDS);
    return mc("same", "Which option is exactly the same as the word?", w, [w, ...distinct(3, () => mutate(w), w)], w, "Compare letter by letter. Only one option is an exact copy.", true);
  },
  wordrev() {
    const w = pick(WORDS.filter((x) => x.length <= 8)), c = [...w].reverse().join("");
    return mc("wordrev", "Reverse the word.", w, [c, ...distinct(3, () => swapAdj(c), c)], c, `Start from the last letter of ${w}: ${c}.`, true);
  },
  letters(short) {
    let t, txt, n;
    do {
      t = pick(["S", "J"]);
      const w = Array.from({ length: short ? R(5, 7) : R(16, 22) }, () => pick(POOL)).join(" ");
      txt = w[0].toUpperCase() + w.slice(1) + ".";
      n = (txt.match(new RegExp(t, "gi")) || []).length;
    } while (short ? n < 1 || n > 4 : n < 2 || n > 9);
    return typed("letters", `How many ${t}/${t.toLowerCase()} are in the paragraph?`, "", [n], `There are ${n}.`, { para: txt, letter: t });
  },
  seq() {
    const t = R(0, 2); let a = [], rule = "";
    if (t === 0) { const s = R(1, 20), d = R(2, 9); for (let i = 0; i < 9; i++) a.push(s + d * i); rule = `Add ${d} each time.`; }
    else if (t === 1) { const s = pick([2, 3, 4, 5]), r = pick([2, 2, 3]), L = r === 2 ? 7 : 6; for (let i = 0; i < L; i++) a.push(s * r ** i); rule = `Multiply by ${r} each time.`; }
    else { const s = R(3, 9), p = R(2, 5), q = pick([2, 3, 4, 5].filter((x) => x !== p)); let v = s; for (let i = 0; i < 9; i++) { a.push(v); v += i % 2 ? q : p; } rule = `The steps alternate: +${p}, +${q}.`; }
    const L = a.length, i = R(2, L - 4), j = R(i + 2, L - 2);
    return typed("seq", "Fill in the two blanks.", a.map((x, k) => (k === i || k === j ? "___" : x)).join(", "), [a[i], a[j]], rule);
  },
};

export const make = (k, short) => GEN[k](short);
export const answerText = (q) => (q.kind === "mc" ? q.ans : q.ans.join(", "));
                                                                                                          
