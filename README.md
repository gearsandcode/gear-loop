# Gear-loop

Three skills for coding agents that turn GitHub Issues and GitHub Projects into a
small, human-gated AI software factory. Claude Code and opencode are supported, and
[four more agents](#supported-agents) are waiting for a test. It is based on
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
  their linked issue and your GitHub checks (the required ones, or the workflow
  checks when none are required), then posts a three-group verdict. It files
  each untracked should-fix finding automatically as a `loop-spec-drafted` issue.

The `gear-` prefix avoids collisions with commands bundled with your agent and with
generic personal skills such as `/review` or `/build`.

## A real example

This repository is built with its own loop. Here is one pass through it:

1. [Issue 29](https://github.com/gearsandcode/gear-loop/issues/29) is the contract,
   with acceptance criteria and non-goals.
2. [Pull request 38](https://github.com/gearsandcode/gear-loop/pull/38) built it and
   closed the issue.
3. [The review](https://github.com/gearsandcode/gear-loop/pull/38#issuecomment-8094455082)
   found nothing to fix before merging and applied `loop-approved`. It also filed
   one finding as a new issue.

## Supported agents

"Supported" means that a build and a review have finished in that agent. "Untested"
means that its documentation says it can read the skills, but nobody has run them there
yet. Each untested agent links to an issue that says how to test it.

| Agent | Status | Start a skill |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/overview) | Supported | `/gear-build` |
| [opencode](https://opencode.ai), versions 1 and 2 | Supported | `/gear-build` |
| Codex CLI | [Untested](https://github.com/gearsandcode/gear-loop/issues/84) | `$gear-build` |
| GitHub Copilot CLI | [Untested](https://github.com/gearsandcode/gear-loop/issues/85) | `/gear-build` |
| Grok Build, formerly Cursor | [Untested](https://github.com/gearsandcode/gear-loop/issues/86) | `/gear-build` |
| Antigravity CLI | [Untested](https://github.com/gearsandcode/gear-loop/issues/87) | `/gear-build` |

`/gear-spec`, `/gear-build` and `/gear-review` in the rest of this README stand for your
agent's own form. In Codex CLI, for example, `/gear-spec` is `$gear-spec`.

## Requirements

- A Git repository hosted on GitHub, with a working `origin` remote
- One of the [agents in the table](#supported-agents). Claude Code must be 2.1.71 or
  newer, the first version with `/loop`
- [Node.js](https://nodejs.org) 22.20 or newer, for the install command
- [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)
  enabled for the repository
- The GitHub CLI (`gh`), signed in with write access to the repository and the
  `project` scope
- At least one GitHub workflow check on pull requests. gear-review uses your
  required checks as the merge gate when you have them, and otherwise the
  workflow checks that ran, since a private repository on GitHub Free cannot
  have required checks. With no checks at all, gear-loop escalates the PR for
  human review

Claude Code repeats a pass with `/loop`, and the other agents with a short shell loop.
[Repeat a pass](#repeat-a-pass) shows both.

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

To skip the questions, name the agent with `-a` and add `-y`. For example, for Claude
Code:

```bash
npx skills add gearsandcode/gear-loop -a claude-code -y
```

For another agent, use its value from this table. To install for every project, add `-g`.

| Agent | `-a` value | Project folder |
| --- | --- | --- |
| Claude Code | `claude-code` | `.claude/skills` |
| opencode | `opencode` | `.agents/skills` |
| Codex CLI | `codex` | `.agents/skills` |
| GitHub Copilot CLI | `github-copilot` | `.agents/skills` |
| Grok Build | `cursor` | `.agents/skills` |
| Antigravity CLI | `antigravity-cli` | `.agents/skills` |

All agents except Claude Code share `.agents/skills`, so one project install covers all
five. The Grok Build terminal may not read that folder. If it does not find the skills,
install them with `-a claude-code`, because it should also read `.claude/skills`.

Then restart your agent to load the skills. In Claude Code, you can run `/reload-skills`
instead.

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
   to this repository. If you run in a sandbox that blocks the network or writing to
   `.git`, ask me for permission. If the `project` scope is missing, run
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
7. Tell me what is missing, then how to start gear-spec in this agent for my first spec.
```

## Daily rhythm (~15 minutes)

1. Run `/gear-spec` whenever an idea hits you. Read the filed issue; if you
   approve the exact contract, apply `loop-agent-ready` to the issue. That label is
   your approval, and the skills never apply it.
2. Build and review with `/gear-build` and `/gear-review`, once each or on repeat.
   [Repeat a pass](#repeat-a-pass) says how in each agent.
3. Read the verdict on each PR and decide what happens next. The skills never
   merge a PR by themselves. One that is `loop-approved`, conflict-free, and green
   on its checks is ready for your decision. For a
   `loop-needs-human-review` PR, first read and resolve the reason for escalation.
   A PR also goes to you when two repair rounds in a row have failed. Remove
   `loop-needs-human-review` to give it a new review and two new repair rounds.
4. Answer concrete questions on `loop-blocked` issues, then remove the `loop-blocked`
   label so a future build pass can resume them.

### Repeat a pass

In Claude Code, start `/loop /gear-build`. If you want reviews to happen continuously,
run `/loop /gear-review` in a second session.

In any other agent, run a shell loop in a terminal, from your project's folder. It starts
a new pass one minute after the last one ends, until you press Ctrl+C. This one is for
opencode:

```bash
while true; do
  opencode run "@gear-build"
  [ $? -eq 130 ] && break
  sleep 60
done
```

The line with `130` makes Ctrl+C stop the loop during a pass in version 2 of opencode.

For another agent, replace the `opencode` line with the command from this table. For
continuous reviews, run the same loop with `gear-review` in a second terminal.

| Agent | Command for one pass | A permission request when nobody can answer |
| --- | --- | --- |
| opencode | `opencode run "@gear-build"` | Rejected |
| Codex CLI | `codex exec --approve-for-me '$gear-build'` | Sent to an automatic reviewer |
| GitHub Copilot CLI | `copilot -p '/gear-build' --no-ask-user --allow-tool='shell(git:*), shell(gh:*), write'` | Denied, unless `--allow-tool` covers it |
| Grok Build | `grok -p '/gear-build' --permission-mode dontAsk`, with `--allow` rules | Denied, unless `--allow` covers it |
| Antigravity CLI | `agy -p '/gear-build'` | Blocked, and the run still reports success |

The commands for [untested agents](#supported-agents) come from their documentation.
Nobody has run gear-loop with them yet.

When a request is refused, that step fails and the pass may end early. In every agent, a
build pass needs permission to:

- use `git` and `gh`
- edit files
- run your project's own checks, such as its tests

The checks differ for each project, so the commands in the table do not allow them. Add
yours to the command or to your agent's configuration. For Copilot in a project that
uses npm, for example, add `shell(npm:*)` to the list in `--allow-tool`.

Each agent has its own way to allow commands without asking:

- **opencode:** versions 1 and 2 use different formats, and `opencode --version` shows
  which one you have. Follow the permissions page for
  [version 1](https://opencode.ai/v1/docs/permissions/) or
  [version 2](https://opencode.ai/docs/permissions/).
- **Codex CLI:** by default, its sandbox has no network access and cannot write to
  `.git`, so `gh`, commits and pushes need permission. See
  [approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security).
- **GitHub Copilot CLI:** see
  [allowing tools](https://docs.github.com/en/copilot/how-tos/copilot-cli/allowing-tools).
- **Grok Build:** see [permissions](https://docs.grok.com/build/features/permissions).
- **Antigravity CLI:** see [permissions](https://antigravity.google/docs/permissions).
  Read the output of each run, because a blocked step does not make it fail.

### Before you leave it running

Run only one builder loop per repository, whichever agent runs it. Use separate clean worktrees if you
intentionally operate on more than one repository task at once.

## What `loop-approved` means

`loop-approved` means the reviewer found no must-fix issue against the GitHub
Issue contract, all required GitHub checks passed, and the PR was not
conflicting at the reviewed commit. When the repository has no required checks, it
means that every workflow check that ran on that commit passed instead. The label is
evidence for a decision. The skills do not treat it as permission to merge.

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
the shell loop needs its terminal. Watch the first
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
