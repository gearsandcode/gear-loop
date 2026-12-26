# Gear-loop

Three skills for Claude Code and opencode that turn GitHub Issues and GitHub Projects
into a small, human-gated AI software factory. It is based on
[Finn-loop](https://github.com/finna/Finn-loop) by Alex Finn.

```mermaid
%%{init: {"flowchart": {"rankSpacing": 30, "wrappingWidth": 300}}}%%
flowchart TB
  idea(["Your idea"]) --> spec["gear-spec interviews you<br/>and files an issue"]
  spec --> approve{{"You approve<br/>the issue"}}
  approve -->|loop-agent-ready| build["gear-build opens<br/>a pull request"]
  build --> review["gear-review checks it<br/>and posts a verdict"]
  review -->|loop-changes-requested| build
  review -->|loop-approved| merge{{"You decide<br/>and merge"}}
  review -->|loop-needs-human-review| merge
```

Three skills, one approval label, one rule: **the skills never merge or enable
auto-merge by themselves**.

- [`skills/gear-spec`](skills/gear-spec/SKILL.md): researches the repo,
  interviews you until the behavior is unambiguous, then creates a GitHub issue with
  acceptance criteria (`AC-N`) and non-goals (`NG-N`) and adds it to the project board.
- [`skills/gear-build`](skills/gear-build/SKILL.md): claims the next safe
  `loop-agent-ready` issue, implements only its contract, verifies it, and opens a
  PR.
- [`skills/gear-review`](skills/gear-review/SKILL.md): reviews open PRs against
  their linked issue and required GitHub checks, then posts a three-group
  verdict. It files each untracked should-fix finding automatically as a
  `loop-spec-drafted` issue.

The `gear-` prefix avoids collisions with commands bundled with Claude Code or opencode and
with generic personal skills such as `/review` or `/build`.

## A real example

This repository is built with its own loop. Here is one pass through it:

1. [Issue 29](https://github.com/gearsandcode/gear-loop/issues/29) is the contract,
   with acceptance criteria and non-goals.
2. [Pull request 38](https://github.com/gearsandcode/gear-loop/pull/38) built it and
   closed the issue.
3. [The review](https://github.com/gearsandcode/gear-loop/pull/38#issuecomment-8094455082)
   found nothing to fix before merging and applied `loop-approved`. It also filed
   one finding as a new issue.

## Requirements

- A Git repository hosted on GitHub, with a working `origin` remote
- One of these agents:
  - [Claude Code](https://code.claude.com/docs/en/overview) 2.1.71 or newer, the
    first version with `/loop`
  - [opencode](https://opencode.ai)
- [Node.js](https://nodejs.org) 22.20 or newer, for the install command
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
  enabled for the repository
- The GitHub CLI (`gh`), signed in with write access to the repository and the
  `project` scope
- At least one required GitHub status check if you want fully automated
  `loop-approved` verdicts; without required CI, gear-loop escalates the PR for
  human review

Both agents can repeat a pass: Claude Code with `/loop`, and opencode with a short
shell loop. [Daily rhythm](#daily-rhythm-15-minutes) shows both.

## Install

### 1. Add the skills

Run this in your project's folder, then choose your agent when it asks:

```bash
npx skills add gearsandcode/gear-loop
```

[`skills`](https://github.com/vercel-labs/skills) is an npm package that downloads
gear-loop from this GitHub repository, because gear-loop has no npm package of its own.
Without a version tag, as here, installing and updating both take the latest version from
the `main` branch.

To skip the questions, name the agent and add `-y`:

| | Claude Code | opencode |
| --- | --- | --- |
| This project | `npx skills add gearsandcode/gear-loop -a claude-code -y` | `npx skills add gearsandcode/gear-loop -a opencode -y` |
| Every project | `npx skills add gearsandcode/gear-loop -a claude-code -g -y` | `npx skills add gearsandcode/gear-loop -a opencode -g -y` |
| Project folder | `.claude/skills` | `.agents/skills` |
| Load the skills | Run `/reload-skills` or restart | Restart |

Installing for one project adds the project folder from the table and a
`skills-lock.json` file to your repository. Get both onto the default branch before
your first `/gear-build` pass, because gear-build stops when the working tree has
uncommitted files. Installing for every project adds no files to the repository.

If you use opencode, keep only one copy of the skills: install them for the project or
for every project, not both. When there are two copies, opencode may load either one,
so a pass can run an old version. To see which files it loads, run the command for your
`opencode --version` in the project's folder.

Version 1:

```bash
opencode debug skill
```

Version 2. If it prints nothing, wait a few seconds and run it again, because opencode
loads the skills in the background:

```bash
opencode api skill.list --param "location[directory]=$PWD" | grep -o '"path":"[^"]*/gear-[^"]*"'
```

To update the skills later, run this in the project, or add `-g` if you installed
them for every project:

```bash
npx skills update gear-spec gear-build gear-review
```

Updating a project install changes the installed files, so get the changes onto the
default branch before the next `/gear-build` pass, as after the first install.

To stay on a fixed version, add its tag to the install command:

```bash
npx skills add 'gearsandcode/gear-loop#v0.1.0'
```

`npx skills update` then stays on that version. To move to a newer one, run the install
command again with the newer tag. To go back to `main`, run it without a tag. The
[releases page](https://github.com/gearsandcode/gear-loop/releases) and
[CHANGELOG.md](CHANGELOG.md) list the versions.

`skills` is a third-party tool. It sends anonymous usage data by default. To turn that
off, set `DISABLE_TELEMETRY=1` when you run it:

```bash
DISABLE_TELEMETRY=1 npx skills add gearsandcode/gear-loop
```

### 2. Set up the repository

Paste this prompt into your agent. It creates the project board and labels, then
checks that everything works. [SETUP.md](SETUP.md) has the commands if you prefer to
do it yourself.

```text
Set up this repository for gear-loop.

1. Check that `gh auth status` and `gh repo view` work, and that my account can push
   to this repository. If the `project` scope is missing, run
   `gh auth refresh -s project` and let me finish in the browser. If `GH_TOKEN` is
   set, that command cannot change it. Ask me to create a new token, set `GH_TOKEN`
   myself outside this chat, and then restart you. Never ask for a token in the chat,
   and never print one.
2. Find a Projects v2 board titled with the repository name
   (`gh repo view --json name --jq .name`), because gear-spec finds the board by that
   title. If there is none, create it for this repository. Keep the default Status
   values (Todo, In Progress, Done), because labels track the lifecycle.
3. Create these labels, with this color and description, and skip any that exist:
   - `loop-spec-drafted` (#58A6FF): Issue drafted, waiting user approval
   - `loop-agent-ready` (#52FF5A): Agent can work on this
   - `loop-in-progress` (#0E8A16): Agent is building it
   - `loop-review` (#B60205): Ready for PR review
   - `loop-approved` (#0e8a16): gear-loop reviewer approved
   - `loop-blocked` (#FF5733): Waiting on a human decision
   - `loop-changes-requested` (#d4c5f9): Changes requested by gear-loop reviewer
   - `loop-needs-human-review` (#bfd4f2): Escalated — human decision required
4. Check that gear-spec, gear-build and gear-review are in your list of skills.
5. Tell me the repository's default branch (do not assume it is main), its required
   GitHub checks, the open issues labeled loop-agent-ready but not loop-blocked, and
   the open pull requests with their gear-loop labels.
6. Run `git status --porcelain`. If it lists files, name them and ask me before you
   commit anything. gear-build needs a clean working tree, and the skill files must be
   on the default branch if they were installed for this project only.
7. Tell me what is missing, then how to run my first spec.
```

## Daily rhythm (~15 minutes)

1. Run `/gear-spec` whenever an idea hits you. Read the filed issue; if you
   approve the exact contract, apply `loop-agent-ready` to the issue. That label is
   your approval, and the skills never apply it.
2. Build and review. In Claude Code, start `/loop /gear-build`. If you want reviews
   to happen continuously, run `/loop /gear-review` in a second session. In
   opencode, use the shell loop below.
3. Read the verdict on each PR and decide what happens next. The skills never
   merge a PR by themselves. One that is `loop-approved`, conflict-free, and green
   on all required checks is ready for your decision. For a
   `loop-needs-human-review` PR, first read and resolve the reason for escalation.
   A PR also goes to you when two repair rounds in a row have failed. Remove
   `loop-needs-human-review` to give it a new review and two new repair rounds.
4. Answer concrete questions on `loop-blocked` issues, then remove the `loop-blocked`
   label so a future build pass can resume them.

### Repeat a pass in opencode

Run this in a terminal, from your project's folder. It starts a new pass one minute
after the last one ends, until you press Ctrl+C:

```bash
while true; do
  opencode run "@gear-build"
  [ $? -eq 130 ] && break
  sleep 60
done
```

The line with `130` makes Ctrl+C stop the loop during a pass in version 2 of opencode.

For continuous reviews, run the same loop with `gear-review` in a second terminal.

Nobody can answer a permission request in such a run. When opencode would ask, it
rejects the request, so that step fails and the pass may end early. Decide in your
opencode configuration which commands the loop may use without asking. Versions 1 and
2 of opencode use different formats for this, and `opencode --version` shows which one
you have. Follow the permissions page for [version 1](https://opencode.ai/v1/docs/permissions/)
or [version 2](https://opencode.ai/docs/permissions/).

### Before you leave it running

Run only one builder loop per repository. Use separate clean worktrees if you
intentionally operate on more than one repository task at once.

## What `loop-approved` means

`loop-approved` means the reviewer found no must-fix issue against the GitHub
Issue contract, all required GitHub checks passed, and the PR was not
conflicting at the reviewed commit. The label is evidence for a decision. The
skills do not treat it as permission to merge.

gear-loop does not create CI for the target project. The target repository owns
its build, test, security, and deployment checks.

## Decision records

Some choices are hard to undo: a new package or service, a framework, a data model or
storage, or a public interface. When an idea needs one, `/gear-spec` compares the
options and recommends one, and you decide. The issue records your choice and the
reasons.

`/gear-build` then writes an architecture decision record (ADR) in the same pull request
as the change. If your repository already has ADRs, it follows their folder and format.
Otherwise, the file goes in `docs/adr/`. Small choices, and updates to packages you
already use, get no ADR.

If a build needs such a choice and nothing records it, `/gear-build` stops and asks you.
`/gear-review` does not approve a pull request that makes one without a record.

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
  its acceptance criteria, non-goals and decisions the contract, whoever wrote them.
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
- After two failed repair rounds in a row, a PR goes to a person instead of back to
  `/gear-build`.
- Spec quality is the bottleneck. Vague acceptance criteria produce confident
  wrong PRs; let `/gear-spec` ask as many questions as it needs.
- The skills never merge or enable auto-merge by themselves.

Each loop runs only while it stays open: `/loop` needs its Claude Code session, and
the shell loop for opencode needs its terminal. Watch the first
few passes and your usage before leaving a new installation unattended.

## Roadmap

The [gear-loop board](https://github.com/users/gearsandcode/projects/11) shows what is
planned and what is in progress.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) says how to propose, make and check a change.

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
