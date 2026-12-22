#!/usr/bin/env node
// Summarise Vitest/Jest JSON reports into the module-builder "Test cases" block.
// Usage: node summarize-tests.mjs <report.json> [more.json …] [--prefix TC-ADM]
// Missing report files are reported (a suite that never ran) rather than ignored.
import { readFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const pIdx = args.indexOf("--prefix");
const prefix = pIdx >= 0 ? args.splice(pIdx, 2)[1] : null;
if (args.length === 0) {
  console.error("usage: summarize-tests.mjs <report.json> [...] [--prefix TC-XXX]");
  process.exit(2);
}

const tcRe = /\bTC-[A-Z]+-\d{3}\b/;
const all = [];
const missing = [];

for (const file of args) {
  if (!existsSync(file)) { missing.push(file); continue; }
  const report = JSON.parse(readFileSync(file, "utf8"));
  for (const suite of report.testResults ?? []) {
    const tests = suite.assertionResults ?? [];
    // A file that failed to load has no tests but a failure message: count it as one failure.
    if (tests.length === 0 && suite.status === "failed") {
      all.push({ title: `(suite failed to run) ${suite.name}`, status: "failed",
        msg: (suite.message ?? "").split("\n")[0], file: suite.name });
    }
    for (const t of tests) {
      all.push({ title: t.fullName || t.title, status: t.status,
        msg: (t.failureMessages ?? []).join(" ").split("\n")[0], file: suite.name });
    }
  }
}

const count = (rows, s) => rows.filter((r) => r.status === s).length;
const skippedStates = ["pending", "skipped", "todo", "disabled"];
const block = (rows) => {
  const skipped = rows.filter((r) => skippedStates.includes(r.status)).length;
  return { total: rows.length - skipped, passed: count(rows, "passed"), failed: count(rows, "failed"), skipped };
};

const overall = block(all);
console.log(`Total - ${overall.total}`);
console.log(`Passed - ${overall.passed}`);
console.log(`Failed - ${overall.failed}`);
if (overall.skipped) console.log(`Skipped - ${overall.skipped}`);

if (prefix) {
  const mine = all.filter((r) => (r.title.match(tcRe)?.[0] ?? "").startsWith(prefix));
  const m = block(mine);
  console.log(`\n${prefix} only: total ${m.total}, passed ${m.passed}, failed ${m.failed}, skipped ${m.skipped}`);
}

const failed = all.filter((r) => r.status === "failed");
if (failed.length) {
  console.log("\nFailed:");
  for (const f of failed) console.log(`- ${f.title}${f.msg ? ` — ${f.msg.slice(0, 160)}` : ""}`);
}
const skipped = all.filter((r) => skippedStates.includes(r.status));
if (skipped.length) {
  console.log("\nSkipped:");
  for (const s of skipped) console.log(`- ${s.title}`);
}
if (missing.length) {
  console.log(`\nMissing reports (suite did not run): ${missing.join(", ")}`);
  process.exitCode = 1;
}
