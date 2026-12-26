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

## Title the pull request

Use `type: summary` or `type(scope): summary`, for example
`fix: keep failed issues out of the build queue`. The title becomes the squash commit
and the changelog entry, so write it for people who use gear-loop.

| Type | Use it for | Version |
| --- | --- | --- |
| `feat` | A new feature | Raises the middle number |
| `fix` | A bug fix | Raises the last number |
| `docs`, `refactor`, `perf`, `test`, `ci`, `chore` | Other changes | |

Put `!` before the colon, as in `feat!: rename a label`, when users must act on the
change after they update. The `!` in the title is the only way to mark such a change,
because the squash commit has no body.

The `Validate` check fails when the title has another format. Edit the title to run it
again. You do not need a new commit.

## Check it

You need [Node.js](https://nodejs.org) 24, the version that the pull request check
uses. There is nothing to install. Run these commands from the repository's root:

```bash
node scripts/validate.mjs
node --test scripts/validate.test.mjs
node --test scripts/check-title.test.mjs
```

The first checks the skills, the labels and the README's links to files. The second
tests the first, and the third tests the title check. If you add a rule to the validator, add a test that breaks it.

## Review

A person reviews every pull request from a fork. The automated reviewer may comment
on it, but it never runs its code or approves it. The skills never merge: the
maintainer decides.
