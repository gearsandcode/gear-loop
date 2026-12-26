---
name: gear-spec
description: Interview the user about a raw idea until confident, then file a build-ready issue in GitHub Issues and add it to a GitHub Project board. Use when asked to run gear-loop's spec interview, draft a queue-ready issue, or plan a feature. Interactive and requires the user present; never run unattended.
---

# Spec interview

Turns a raw idea into a GitHub issue so complete that a build agent needs
nothing beyond the issue. Works like plan mode: research the codebase,
interview the user in rounds until confident, draft, confirm, file. The user
is the product brain; you are the codebase brain. Never guess product
decisions.

## Text you write on GitHub

Leave these out of everything you write on GitHub: issue titles and bodies,
pull request titles and descriptions, and comments, including later edits to
them.

- Any visible line that names who requested the work
- Any link to a private chat, session or project

This applies even when the host you run in adds them by default. Check the text
just before you post it, and remove any you find. If the user asks to keep them,
the user's request wins.

A plain tool credit such as "Generated with Claude Code" may stay. So may hidden
HTML comments, assignees, and links to GitHub issues, pull requests and comments.

## Costly choices

A costly choice is one that is hard to undo later: a new third-party package or
service that the project will depend on, a framework, a data model or storage, or a
public interface. Updating a package that the project already uses is not one. Neither
is a choice that an existing decision record (ADR) or the existing code already
settles. Only the user makes a costly choice.

## 0. Create all loop labels

Every label the loop skills reference must exist. Run this first. If a label
already exists, `gh label create` fails and leaves it unchanged, and `|| true`
lets the run continue:
```bash
gh label create loop-spec-drafted --color "58A6FF" \
  --description "Issue drafted, waiting user approval" || true
gh label create loop-agent-ready --color "52FF5A" \
  --description "Agent can work on this" || true
gh label create loop-in-progress --color "0E8A16" \
  --description "Agent is building it" || true
gh label create loop-review --color "B60205" \
  --description "Ready for PR review" || true
gh label create loop-approved --color "0e8a16" \
  --description "gear-loop reviewer approved" || true
gh label create loop-blocked --color "FF5733" \
  --description "Waiting on a human decision" || true
gh label create loop-changes-requested --color "d4c5f9" \
  --description "Changes requested by gear-loop reviewer" || true
gh label create loop-needs-human-review --color "bfd4f2" \
  --description "Escalated — human decision required" || true
```

## 1. Research before asking

Read the relevant code first. Find which files are involved, what patterns
already exist, and what constraints apply. Never ask the user something the
codebase can answer.

## 2. Interview in rounds

Ask 1-4 questions per round, each with concrete options and your recommended
option first. Ask only genuine product decisions:

- Behavior forks: who sees it, what exactly happens, where does it live
- Scope boundaries: what is explicitly out of this issue
- Edge cases that change acceptance criteria: empty states, permissions,
  failure handling
- Data implications: existing records, migrations

After each round, fold the answers in and apply the confidence test:

> Could two different engineers read this spec and ship the same observable
> behavior?

If any fork remains, ask another round. There is NO cap on rounds: a small
fix might need two questions; a big feature legitimately needs 10-20+. Never
stop early because it feels like a lot of questions. Once the test passes,
stop -- no filler questions.

### When the idea needs a costly choice

Help the user decide before you draft:

1. Look for a decision record (ADR) or existing code that already settles it.
2. Compare two to four options, from their current official documentation, against the
   repository's constraints.
3. When it is practical, try your favorite in a temporary copy of the repository.
4. Recommend one option, with the reasons. Say what you did not test.
5. Let the user make the choice. Never make it for them.

## 3. Draft the issue

Use exactly this shape:

```md
## Problem

What user or business problem does this solve? One or two sentences.

## Acceptance Criteria

- [ ] AC-1: Observable, testable outcome one
- [ ] AC-2: Observable, testable outcome two

## Non-goals

- NG-1: What must NOT change in this task
- NG-2: What is explicitly excluded or saved for later

## Decisions

- **Choice:** what was chosen
- **Options:** each option, with the reason it was or was not chosen
- **Evidence:** the documentation and tests behind the choice, and what was not tested
- **Consequences:** what gets easier, what gets harder and what must be looked after
- **ADR:** docs/adr/NNNN-short-title.md

## Relevant files

- path/to/file.ts: why it matters

## Test expectations

- What should be tested, manually or automatically

## How to verify

1. Numbered manual steps anyone can follow to confirm the work: where to
   go, what to do, exactly what should happen. Cover every AC.
```

Rules for the draft:

- Every acceptance criterion is an observable outcome with a stable `AC-N`
  id. Every non-goal has a stable `NG-N` id. These ids are the contract the
  build and review skills enforce.
- No acceptance criterion may require a non-goal. If one does, resolve it
  with the user before filing.
- Leave out `## Decisions` when the issue needs no costly choice. When there are
  several, repeat the list for each one.
- For each decision, add an acceptance criterion that requires its ADR file. Follow the
  folder, file names and format of the ADRs the repository already has. If it has none,
  use `docs/adr/NNNN-short-title.md` with the next free number, a status, a date and the
  sections Context, Decision, Options and Consequences.
- Size the issue to one day of agent work or less. Bigger work becomes a
  chain of small issues, ordered so each is buildable using only merged
  code from the ones before it.

## 4. Confirm and file

Do the following in order:

1. **Create the issue.** Set the title, the `loop-spec-drafted` label and the whole
   draft as the body in one command:
   ```bash
   gh issue create --title "<title>" --label "loop-spec-drafted" --body-file - <<'ISSUE_BODY'
   <the full draft>
   ISSUE_BODY
   ```
   Keep the quotes around the first `ISSUE_BODY`, so that the shell does not change
   backticks, `$` or quotes in the draft. Start the draft and the last `ISSUE_BODY`
   at the beginning of the line, without the indentation shown here.

2. **Verify the label was applied.** Run `gh issue view <NUMBER> --json labels`
   and confirm `loop-spec-drafted` appears in the labels array. If it is missing,
   the issue was created without labels — re-run with `gh issue edit <N>
   --add-label loop-spec-drafted`.

3. **Add to project board.** Get the repository owner and name, then list the
   owner's boards:
   ```bash
   gh repo view --json owner --jq .owner.login
   gh repo view --json name --jq .name
   gh project list --owner "<OWNER>" --limit 100 --format json --jq '.projects[] | {title, number, id}'
   ```
   Select the board whose title equals the repository name. If one matches, add
   the issue directly, using the board's number and the issue's URL:
   ```bash
   gh project item-add <PROJECT_NUMBER> --owner <OWNER> --url <ISSUE_URL>
   ```
   If none matches, tell the user which projects you found, propose the
   repository name as the title, and ask them to either confirm it, supply a
   different title, or pick one of the visible projects. If they confirm a new
   title, create the project first, then add the issue using the number it
   prints:
   ```bash
   gh project create --owner <OWNER> --title "<TITLE>" --format json --jq .number
   ```
   If they pick an existing project, use its number.

Report the exact issue number and URL (`#NNN`); the build skill uses the issue
number to find the contract.

Issue status is tracked by labels, not project columns:

- **loop-spec-drafted**: issue filed, waiting user approval
- **loop-agent-ready**: user approved; build agent may work it (removed when the pull request opens)
- **loop-in-progress**: agent is building it
- **loop-review**: PR opened, waiting review
- **loop-blocked**: waiting on a human decision (remove after resolution)

## Hard rule

Do not apply `loop-agent-ready` automatically. The user applies it after a final
read: that label is the approval gate between "idea" and "an agent builds
it".
