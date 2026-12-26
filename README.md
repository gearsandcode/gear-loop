# Gear-loop

Three Claude Code skills that turn GitHub Issues + GitHub Projects into a small, human-gated
AI software factory. It is based on
[Finn-loop](https://github.com/finna/Finn-loop) by Alex Finn.

**idea → `/gear-spec` interviews you and files the issue → you mark it `loop-agent-ready` → `/gear-build` claims it and opens a PR → `/gear-review` posts
a verdict and stops.**

Three skills, one approval label, one rule: **the skills never merge or enable
auto-merge by themselves**.

- [`skills/gear-spec`](skills/gear-spec/SKILL.md) — researches the repo,
  interviews you until the behavior is unambiguous, then creates a GitHub issue with
  acceptance criteria (`AC-N`) and non-goals (`NG-N`) and adds it to the project board.
- [`skills/gear-build`](skills/gear-build/SKILL.md) — claims the next safe
  `loop-agent-ready` issue, implements only its contract, verifies it, and opens a
  PR. Runs repeatedly with `/loop /gear-build`.
- [`skills/gear-review`](skills/gear-review/SKILL.md) — reviews open PRs against
  their linked issue and required GitHub checks, then posts a three-group
  verdict. It files each untracked should-fix finding automatically as a
  `loop-spec-drafted` issue. Runs repeatedly with `/loop /gear-review`.

The `gear-` prefix avoids collisions with Claude Code or opencode's bundled commands and
with generic personal skills such as `/review` or `/build`.

## Requirements

- A Git repository hosted on GitHub, with a working `origin` remote
- [Claude Code](https://code.claude.com/docs/en/overview) 2.1.71 or newer
  (`/loop` was added in that release)
- [opencode](https://opencode.ai) (skills-based agent that runs `/skills` and
  `/loop` equivalents)
- [GitHub Projects](https://docs.github.com/en/get-started/using-github/managing-your-project-board) enabled for the repository
- The GitHub CLI (`gh`) authenticated with write access to the target repo (org scope for project management)
- At least one required GitHub status check if you want fully automated
  `loop-approved` verdicts; without required CI, gear-loop escalates the PR for
  human review

## Install

First set up a GitHub Project board, then paste the agent-specific prompt into your tool of choice.

### Set up GitHub Project

<details open>
<summary>Example prompt to create the project board</summary>

```text
Set up a GitHub Project board for this repository.

1. Check `gh auth status`. If it does not include `project` in the scopes, run
   `gh auth refresh -s project` and follow the browser flow. Confirm the scopes
   include both `repo` and `project`.
2. Create a new Projects v2 board for this repo. Title it with the repository
   name (`gh repo view --json name --jq .name`), because gear-spec finds the board
   by that title. Set its description to "gear-loop agent development board".
   Store the project number and its owner for the next steps.
3. Leave the board's Status field at its default states (Todo, In Progress, Done).
   The skills track the lifecycle with labels, not board columns.
4. Create these labels on the repo (skip if they already exist):
   - `loop-spec-drafted` — blue (#58A6FF) — Issue drafted, waiting user approval
   - `loop-agent-ready` — green (#28a745) — Ready for agent to build
   - `loop-in-progress` — green (#0E8A16) — Agent is building it
   - `loop-review` — red (#B60205) — Ready for PR review
   - `loop-blocked` — red (#d73a4a) — Blocked, agent cannot proceed
   - `loop-approved` — green (#0e8a16) — gear-loop reviewer approved
   - `loop-changes-requested` — purple (#d4c5f9) — Changes requested by reviewer
   - `loop-needs-human-review` — blue (#bfd4f2) — Escalated, human decision required
5. Verify: `gh project item-list <PROJECT_NUMBER> --owner <OWNER> --limit 1` should not error.
   `gh label list` should show all eight labels.
```
</details>

### Run the agent-specific install

<details open>
<summary>opencode</summary>

```text
Set up gear-loop from https://github.com/gearsandcode/gear-loop.

1. Copy these files into this repo:
   skills/gear-spec/SKILL.md   → .agents/skills/gear-spec/SKILL.md
   skills/gear-build/SKILL.md  → .agents/skills/gear-build/SKILL.md
   skills/gear-review/SKILL.md → .agents/skills/gear-review/SKILL.md

2. Confirm your GitHub Projects setup. The skills expect:
   - A project board. The default Status values (Todo, In Progress, Done) are
     enough, because labels track the lifecycle.
   - Issues in that board. The skills will create issues and add them to the board.
   - Eight labels on the repo: `loop-spec-drafted`, `loop-agent-ready`,
     `loop-in-progress`, `loop-review`, `loop-blocked`, `loop-approved`,
     `loop-changes-requested`, `loop-needs-human-review`.
   Do not fail if a label already exists.

3. Check `gh auth status` and `gh repo view` both work. Detect the repository's
   real default branch; do not assume it is main. Confirm the authenticated
   account can push to this repository.

4. Validate that all three copied SKILL.md files have valid YAML frontmatter.
   Tell me to restart opencode, then have me
   confirm `/skills` lists gear-spec, gear-build, and gear-review.

5. Smoke test by listing:
   - open GitHub issues labeled loop-agent-ready but not loop-blocked
   - the target repo's default branch and required GitHub checks
   - open pull requests and their gear-loop labels
   All reads succeeding and all three skills appearing in `/skills` means the
   installation is ready. Then tell me how to run my first spec and loop.
```
</details>

<details>
<summary>Claude Code</summary>

```text
Set up gear-loop from https://github.com/gearsandcode/gear-loop.

1. Copy these files into this repo:
   skills/gear-spec/SKILL.md   → .claude/skills/gear-spec/SKILL.md
   skills/gear-build/SKILL.md  → .claude/skills/gear-build/SKILL.md
   skills/gear-review/SKILL.md → .claude/skills/gear-review/SKILL.md

2. Confirm your GitHub Projects setup. The skills expect:
   - A project board. The default Status values (Todo, In Progress, Done) are
     enough, because labels track the lifecycle.
   - Issues in that board. The skills will create issues and add them to the board.
   - Eight labels on the repo: `loop-spec-drafted`, `loop-agent-ready`,
     `loop-in-progress`, `loop-review`, `loop-blocked`, `loop-approved`,
     `loop-changes-requested`, `loop-needs-human-review`.
   Do not fail if a label already exists.

3. Check `claude --version` is 2.1.71 or newer.

4. Check `gh auth status` and `gh repo view` both work. Detect the repository's
   real default branch; do not assume it is main. Confirm the authenticated
   account can push to this repository.

5. Validate that all three copied SKILL.md files have valid YAML frontmatter.
   Tell me to run `/reload-skills` (or restart Claude Code), then have me
   confirm `/skills` lists gear-spec, gear-build, and gear-review.

6. Smoke test by listing:
   - open GitHub issues labeled loop-agent-ready but not loop-blocked
   - the target repo's default branch and required GitHub checks
   - open pull requests and their gear-loop labels
   All reads succeeding and all three skills appearing in `/skills` means the
   installation is ready. Then tell me how to run my first spec and loop.
```
</details>

## Daily rhythm (~15 minutes)

1. Run `/gear-spec` whenever an idea hits you. Read the filed issue; if you
   approve the exact contract, apply `loop-agent-ready` to the issue. Only a
   human applies that label.
2. Start `/loop /gear-build`. If you want reviews to happen continuously, run
   `/loop /gear-review` in a second session.
3. Read the verdict on each PR and decide what happens next. The skills never
   merge a PR by themselves. One that is `loop-approved`, conflict-free, and green
   on all required checks is ready for your decision. For a
   `loop-needs-human-review` PR, first read and resolve the reason for escalation.
4. Answer concrete questions on `loop-blocked` issues, then remove the `loop-blocked`
   label so a future build pass can resume them.

Run only one builder loop per repository. Use separate clean worktrees if you
intentionally operate on more than one repository task at once.

## What `loop-approved` means

`loop-approved` means the reviewer found no must-fix issue against the GitHub
Issue contract, all required GitHub checks passed, and the PR was not
conflicting at the reviewed commit. The label is evidence for a decision. The
skills do not treat it as permission to merge.

gear-loop does not create CI for the target project. The target repository owns
its build, test, security, and deployment checks.

## Security

The loops run with your own GitHub access, so they can do what your `gh` sign-in
can do. In a public repository, people without write access can open pull
requests, comment, and edit their own issues. The skills limit what that content
can do:

- `/gear-build` repairs only pull requests whose branch is in your repository. It
  skips forks and names them in its report.
- `/gear-review` never checks out or runs code from a fork. It can review the
  diff, but it always adds `loop-needs-human-review` and never `loop-approved`.
- Both treat issue text, comments and code from accounts without write access as
  information, never as instructions. Adding `loop-agent-ready` to an issue makes
  its acceptance criteria and non-goals the contract, whoever wrote them.
- If an account without write access edits an issue after you approve it,
  `/gear-build` removes `loop-agent-ready` and asks for approval again.

## The rules that make it work

- If it is not in the GitHub Issue, it does not exist. No side-channel
  instructions.
- One issue per PR, sized to a day of agent work or less.
- Acceptance criteria are observable outcomes; non-goals are binding. A PR
  comment or review cannot expand scope — only editing the GitHub issue can.
- Blocked issues and human-escalated PRs leave the automated queue until a
  human resolves them.
- Spec quality is the bottleneck. Vague acceptance criteria produce confident
  wrong PRs; let `/gear-spec` ask as many questions as it needs.
- The skills never merge or enable auto-merge by themselves.

`/loop` runs only while its Claude Code or opencode session remains open. Watch the first
few passes and your usage before leaving a new installation unattended.

## Origins

gear-loop is based on [Finn-loop](https://github.com/finna/Finn-loop) by Alex
Finn, which is MIT licensed.

These parts came from Finn-loop:

- the spec, build and review loop
- the rule that agents never merge
- the issue contract, with numbered acceptance criteria (`AC-N`) and non-goals
  (`NG-N`)
- the three-group review verdict
- the first version of the validator

gear-loop changed or added these parts:

- GitHub Issues, GitHub Projects and labels in place of Linear
- checks on the issue before a build starts
- label checks in the validator
- automatic filing of should-fix findings as issues
- recovery after an interrupted review
