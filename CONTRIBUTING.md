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
tests the first, and that the hook below runs every command. The third tests the title
check. If you add a rule to the validator, add a test that breaks it.

A hook can run these commands before each commit and stop the commit when one fails. It
is optional, and off until you run this once in your clone:

```bash
git config core.hooksPath .githooks
```

To turn it off:

```bash
git config --unset core.hooksPath
```

The hook checks the files in your working folder, including changes that you have not
staged. `Validate` still checks every pull request.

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

## Releases

This section is for the maintainer. After a change that needs a release is merged, a bot
opens a release pull request with the next version and its changelog entries. The bot
keeps that pull request up to date as more changes are merged.

To publish the version:

1. Read the release pull request.
2. Approve its waiting `Validate` run. The run waits again if the bot updates the pull
   request.
3. When the check passes, merge it with a squash merge. This creates the tag and the
   GitHub release.

`CHANGELOG.md` is generated, so do not edit it by hand.

The skills never publish a release. Only the maintainer merges the release pull request,
and it is never merged automatically. Keep GitHub's built-in token in the release
workflow: with a personal token, the pull request would look like the maintainer's own.
[ADR 0001](docs/adr/0001-publish-releases-with-release-please.md) has the reasons.
