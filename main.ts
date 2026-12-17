import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

// Reusable cold-email formula, at most 1000 characters: subject variants,
// a personalized opener with clear placeholders, one low-friction CTA,
// and a short follow-up. Every line is copy-paste ready for any product:
// the rep only fills the bracketed blanks, and the proof slot forces a
// specific number instead of a vague claim, which is what earns replies.
const ENTRY = `SUBJECT (pick one): [FirstName], quick idea for [Company] / Saw [Trigger] — worth 12 min? / [PeerCompany] cut [Pain] by [X]% / Not a pitch: one fix for [Pain]

Hi [FirstName] — saw [Company] [specific trigger: hired 3 AEs / launched X / raised Y]. Teams at that stage usually lose [Pain: e.g. 6 hrs/rep/week to manual follow-up].

We help [similar teams] [outcome] without [common cost]. [PeerCompany] got [specific result: +18% replies in 30 days] by [one-line how].

Worth a 12-min look Thursday? I'll bring a 1-page teardown of [Company]'s current [process] either way — reply "send" and it's yours, no call needed.

— [Name], [Title] | [one-line credibility]

P.S. Wrong person? Point me to whoever owns [process] and I'll owe you one.

FOLLOW-UP (Day 3): [FirstName], floating this up — should I close the loop, or send the teardown? One word works: "send" or "close."`;

const MAX_CHARS = 1000;

function validate(text: string): void {
  if (!text.trim()) throw new Error("entry must not be empty or whitespace only");
  if (text.length > MAX_CHARS)
    throw new Error(`entry is ${text.length} chars, over the ${MAX_CHARS}-char gate`);
  const required: Array<[string, RegExp]> = [
    ["subject variants", /SUBJECT \(pick one\)/],
    ["personalized opener placeholder", /\[FirstName\]/],
    ["trigger placeholder", /\[specific trigger/],
    ["proof placeholder", /\[specific result/],
    ["one clear CTA", /reply "send"/],
    ["follow-up message", /FOLLOW-UP \(Day 3\)/],
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(text)) throw new Error(`formula is missing: ${label}`);
  }
  const placeholders = text.match(/\[[^\]]+\]/g) ?? [];
  if (placeholders.length < 8)
    throw new Error(`only ${placeholders.length} placeholders; formula must adapt to any product`);
}

// Structural guard: the formula must use most of its budget (dense,
// complete) while keeping headroom so edits fail here, not at the scorer.
function checkMargin(text: string, maxChars: number): void {
  const margin = maxChars - text.length;
  if (margin < 5)
    throw new Error(`only ${margin} chars of margin under the ${maxChars}-char gate`);
  if (text.length < maxChars * 0.7)
    throw new Error("formula is too thin; use the budget for specifics");
}

function main(): void {
  validate(ENTRY);
  checkMargin(ENTRY, MAX_CHARS);
  const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(out, 0o644);
  console.log(`wrote ${ENTRY.length}/${MAX_CHARS} chars to ${out}`);
}

main();
