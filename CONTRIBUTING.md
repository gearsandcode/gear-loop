# Contributing to gear-loop

## Propose a change

[Open an issue](https://github.com/gearsandcode/gear-loop/issues) before you write
code. Describe the problem, what should be true when it is solved, and what should
stay the same. The maintainer turns an accepted idea into numbered acceptance criteria
(`AC-N`) and non-goals (`NG-N`), and adds `loop-agent-ready` when it can be built.

## Make the change

Each pull request solves one issue. Put `Closes #N` in its description, say how each
acceptance criterion is met, and leave the non-goals alone. If you find something
else to fix, open another issue.

## Check it

You need [Node.js](https://nodejs.org) 24, the version that the pull request check
uses. There is nothing to install. Run both commands from the repository's root:

```bash
node scripts/validate.mjs
node --test scripts/validate.test.mjs
```

The first checks the skills, the labels and the README's links to files. The second
tests the first. If you add a rule to the validator, add a test that breaks it.

## Record a decision

Some choices are hard to undo, such as a new third-party package or service, a
framework, or a change to how the skills work together. The maintainer makes these, and
an architecture decision record (ADR) in [docs/adr/](docs/adr/) says why. Small choices
do not need one.

Add the ADR to the pull request that makes the change, as
`docs/adr/NNNN-short-title.md` with the next free number. It has a status, a date, the
context, the decision, the options and the consequences.
[ADR 0001](docs/adr/0001-publish-releases-with-release-please.md) is an example.

Do not rewrite an accepted ADR when a decision changes. Write a new one that replaces
it, and link to the new one from the old one's status.

## Review

A person reviews every pull request from a fork. The automated reviewer may comment
on it, but it never runs its code or approves it. The skills never merge: the
maintainer decides.
