# Gear-loop Setup Guide: GitHub Projects

This guide covers setting up GitHub Projects and labels to work with gear-loop.
It does not install the skills: see [Install](README.md#install) in the README for that.

Decision records (ADRs) need no setup. [Decision records](README.md#decision-records) in
the README says when the skills write one.

## Prerequisites

- The repository must have GitHub Projects enabled (enabled by default on public
  repos; on private repos, ensure Projects are enabled in **Settings →
  General**).
- `gh` CLI authenticated with `repo` and `project` scopes. Run
  `gh auth status` to verify.

## Step 1: Create a project board

Title the board with the repository name. gear-spec finds the board by that
title. Get the owner and the name from inside the repository:

```bash
gh repo view --json owner --jq .owner.login
gh repo view --json name --jq .name
```

Create the board with those values:

```bash
gh project create \
  --owner <OWNER> \
  --title "<REPO_NAME>" \
  --format json --jq .number
```

This prints the project number (e.g. `8`). Note it, then set the description:

```bash
gh project edit <PROJECT_NUMBER> --owner <OWNER> --description "Agent-driven development board for gear-loop"
```

Default Status field states (Todo, In Progress, Done) are sufficient.
Issue lifecycle is tracked by **labels**, not project columns.

## Step 2: Create required repository labels

Issue and PR lifecycle is tracked by labels, not project columns. These commands
create the eight labels:

```bash
gh label create loop-spec-drafted --color "58A6FF" --description "Issue drafted, waiting user approval" || true
gh label create loop-agent-ready --color "52FF5A" --description "Agent can work on this" || true
gh label create loop-in-progress --color "0E8A16" --description "Agent is building it" || true
gh label create loop-review --color "B60205" --description "Ready for PR review" || true
gh label create loop-approved --color "0e8a16" --description "gear-loop reviewer approved" || true
gh label create loop-blocked --color "FF5733" --description "Waiting on a human decision" || true
gh label create loop-changes-requested --color "d4c5f9" --description "Changes requested by gear-loop reviewer" || true
gh label create loop-needs-human-review --color "bfd4f2" --description "Escalated — human decision required" || true
```

The `|| true` suppresses errors if labels already exist.

## Step 3: Verify the setup

```bash
# Check that labels exist
gh label list

# Check that project board exists
gh project item-list <PROJECT_NUMBER> --owner <OWNER> --limit 5

# Create a test issue (this prints its URL) and verify it appears in the project
gh issue create --title "gear-loop test" --label "loop-spec-drafted" --body "Test"
gh project item-add <PROJECT_NUMBER> --owner <OWNER> --url <ISSUE_URL>
gh project item-list <PROJECT_NUMBER> --owner <OWNER>
```

## How the skills use labels (not columns)

### gear-spec
Creates a GitHub issue, applies the `loop-spec-drafted` label, and adds the issue to
the project board for visibility. It never applies `loop-agent-ready`. The user
applies that label after a final read of the issue, and that is the approval.

### gear-build
Finds `loop-agent-ready` issues via `gh issue list --label loop-agent-ready --search "-label:loop-blocked -label:loop-needs-human-review"`.
Claims an issue by assigning it and adding the `loop-in-progress` label. When the PR
is opened, adds the `loop-review` label to the issue and removes `loop-agent-ready` and
`loop-in-progress` from it. The PR does not get `loop-review`.

### gear-review
Reviews open PRs and sets `loop-approved`, `loop-changes-requested`, or
`loop-needs-human-review` labels on the PR.

## Troubleshooting

### gear-build finds no issues

Run the command that gear-build uses. An issue is listed only when it is open, has
`loop-agent-ready`, and has neither `loop-blocked` nor `loop-needs-human-review`:

```bash
gh issue list --state open --label loop-agent-ready --search "-label:loop-blocked -label:loop-needs-human-review"
```

### A scope is missing

The skills need the `repo` and `project` scopes. `gh auth status` shows the scopes you
have, and whether `gh` uses a stored login or the `GH_TOKEN` variable.

- **Stored login:** add the scope, and finish in the browser:

  ```bash
  gh auth refresh -s project
  ```

- **`GH_TOKEN` is set:** `gh auth refresh` cannot change that token. Create a new
  classic token with the `repo`, `read:org` and `project` scopes, and set `GH_TOKEN`
  to it. Or unset `GH_TOKEN` and run `gh auth login -s project`.

### A fine-grained token cannot open your board

Fine-grained tokens cannot access a project board that a user account owns. Use a
stored login or a classic token for a personal board.

### `gh` fails with "Bad credentials" (HTTP 401)

The token has expired, was revoked or is wrong. Run `gh auth login -s project`
again, or set `GH_TOKEN` to a new token.

### You want more Status columns on the board

The skills do not need them, because labels track each step. `gh` has no command that
adds an option to the Status field, and `gh project field-create` makes a new field
instead.
