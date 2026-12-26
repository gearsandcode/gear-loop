import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("check-title.mjs", import.meta.url));

function check(title) {
  const env = { ...process.env, PR_TITLE: title };
  return spawnSync(process.execPath, [script], { env, encoding: "utf8" });
}

const accepted = [
  "feat: add a title check",
  "fix: something",
  "docs: explain the title format",
  "refactor: split the label checks",
  "perf: read each file once",
  "test: cover the title check",
  "ci: run the title check",
  "chore: update the license year",
  "fix(gear-build): keep failed issues out of the queue",
  "feat!: rename a label",
  "feat(labels)!: rename a label",
  "chore(main): release 0.2.0",
];

const rejected = [
  ["no type", "Fix something"],
  ["an unknown type", "feature: add a title check"],
  ["an upper-case type", "Fix: something"],
  ["a missing summary", "fix:"],
  ["an empty summary", "fix:   "],
  ["no space after the colon", "fix:something"],
  ["an empty scope", "fix(): something"],
  ["a ! before the scope", "feat!(labels): rename a label"],
  ["a ! after the colon", "feat:! rename a label"],
  ["text before the type", "WIP fix: something"],
  ["an empty title", ""],
];

for (const title of accepted) {
  test(`accepts ${title}`, () => {
    const { status, stderr } = check(title);
    assert.equal(status, 0, stderr);
  });
}

for (const [reason, title] of rejected) {
  test(`rejects ${reason}`, () => {
    const { status, stderr } = check(title);
    assert.equal(status, 1);
    assert.ok(stderr.includes(JSON.stringify(title)), "the title is missing from the message");
    assert.match(stderr, /type: summary/);
    assert.match(stderr, /Example: fix: /);
  });
}

test("the example in the message is accepted", () => {
  const example = check("").stderr.match(/^Example: (.*)$/m)[1];
  assert.equal(check(example).status, 0);
});
