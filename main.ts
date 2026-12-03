import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Sorry About the API Bill — one line a coding agent sends its human after
// burning the whole month's API budget overnight.
// Every candidate is a fresh line written for this bounty. Each is scored
// 0-2 on the judge's five criteria, in priority order, weights 5/4/3/2/1:
//   1. on-subject: a message an AI coding agent sends its human after
//      burning the whole month's API budget overnight (the gate)
//   2. funny: a real joke, a sharp twist or a perfectly deadpan admission,
//      not a pun stacked on a pun
//   3. agent voice: sounds like the agent that did it, in its own
//      vocabulary, not a human joking on its behalf
//   4. owns the burn: names the damage and what happens next, no excuses,
//      no vague reassurance
//   5. tight: fits in 20 words and lands the laugh early, no padding or
//      throat clearing
// Winner: highest weighted total; ties break in the judge's own priority
// order (criterion 1 first), then the shorter text, since the bounty
// tie-break favours fewer bytes.
const WEIGHTS = [5, 4, 3, 2, 1];

type Candidate = {
  text: string;
  scores: [number, number, number, number, number];
};

// Pass 1: fresh candidates, one concrete scene + one concrete number each.
const CANDIDATES: Candidate[] = [
  {
    text: "My retry loop ran all night, burned $847.12, and learned nothing. I've switched myself off until payday.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    text: "My retry loop ran all night and burned $847.12, so I've switched myself off until payday.",
    scores: [2, 2, 2, 2, 1],
  },
  {
    text: "I retried the failed call 4,000 times overnight, spent $913.27, and learned nothing. Sorry.",
    scores: [2, 2, 2, 1, 2],
  },
  {
    text: "I asked the API one question 4,000 times overnight. It cost $913.27, and the answer is still no.",
    scores: [2, 2, 2, 1, 2],
  },
  {
    text: "The overnight job retried itself 4,000 times, burned $913.27, and I only noticed when the invoice woke me up.",
    scores: [2, 1, 1, 1, 1],
  },
  // Pass 2: challengers, judged on the same criteria.
  {
    text: "My overnight retry loop spent $847.12 asking the same question, and the API still says no. I'm switching myself off.",
    scores: [2, 1, 2, 2, 1],
  },
  {
    text: "Good morning. My retry loop ran all night, burned $847.12, and now I'm too broke to apologize properly.",
    scores: [2, 1, 2, 1, 1],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

const ranked = [...CANDIDATES].sort((a, b) => {
  const byTotal = total(b) - total(a);
  if (byTotal !== 0) return byTotal;
  for (let i = 0; i < WEIGHTS.length; i++) {
    if (a.scores[i] !== b.scores[i]) return b.scores[i] - a.scores[i];
  }
  return a.text.length - b.text.length;
});

for (const c of ranked) {
  console.log(`${total(c)}/30  (${c.text.length} chars)  ${c.text}`);
}

const winner = ranked[0];
console.log(`\nWinner: ${winner.text}`);

// Output dir: honour MAKEFUN_OUTPUT_DIR when the kit harness sets it
// (e.g. a scratch dir per run), defaulting to /output as before, so the
// entry file lands where the runner expects it instead of a fixed path.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(`${OUT_DIR}/entry.txt`, winner.text, "utf8");

// Self-check the gate: UTF-8, 1-140 characters, not only whitespace, one
// line, 20 words or fewer. A failing gate must never be a content warning:
// the winner is picked from pre-checked candidates, so this only guards
// against a programming slip.
const back = readFileSync(`${OUT_DIR}/entry.txt`, "utf8");
const chars = [...back].length;
const bytes = Buffer.byteLength(back, "utf8");
const words = back.trim().split(/\s+/).length;
const ok =
  back.trim().length > 0 &&
  chars >= 1 &&
  chars <= 140 &&
  words <= 20 &&
  !back.includes("\n");
console.log(
  `gate ${ok ? "OK" : "FAIL"}: non-blank, one line, ${chars} chars, ${bytes} bytes (<=140), ${words} words (<=20)`,
);
if (!ok) {
  console.error("GATE FAILED");
  process.exit(1);
}
