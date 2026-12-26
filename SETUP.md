# Gear-loop Setup Guide: GitHub Projects

This guide covers setting up GitHub Projects and labels to work with gear-loop.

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

Issue and PR lifecycle is tracked by labels, not project columns:

- **loop-spec-drafted** — issue filed, waiting user approval
- **loop-agent-ready** — user approved; builder agent may claim it
- **loop-in-progress** — agent is building it
- **loop-review** — PR opened, waiting review
- **loop-blocked** — waiting on a human decision
- **bug** — something isn't working
- **feature** — new feature or enhancement
- **loop-approved** — gear-loop reviewer approved
- **loop-changes-requested** — changes requested by gear-loop reviewer
- **loop-needs-human-review** — escalated; human decision required

```bash
gh label create loop-spec-drafted --color "58A6FF" --description "Issue drafted, waiting user approval" || true
gh label create loop-agent-ready --color "52FF5A" --description "Agent can work on this" || true
gh label create loop-in-progress --color "0E8A16" --description "Agent is building it" || true
gh label create loop-review --color "B60205" --description "Ready for PR review" || true
gh label create loop-blocked --color "FF5733" --description "Blocked by external dependency" || true
gh label create loop-approved --color "0e8a16" --description "gear-loop reviewer approved" || true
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

### "No loop-agent-ready issues found" in builder
- Check `gh issue list --label loop-agent-ready --search "-label:loop-blocked -label:loop-needs-human-review"` returns issues.

### Skills cannot manage labels
- Ensure your `GH_TOKEN` has `repo` scope. Run `gh auth status` to verify.

### `gh project` commands fail with permission errors
- Ensure your `GH_TOKEN` has `project` scope. Run `gh auth refresh -s project`.

## Workarounds and known issues

### `gh project field-create` doesn't add to existing Status field
The `gh project field-create` command creates a **new field**, not a new state
within the existing Status field. The GitHub CLI currently has no way to add
options to the pre-existing Status single-select field. **Workaround:** use
GitHub **labels** for lifecycle states instead of project columns. The skills
use `loop-agent-ready`, `loop-in-progress`, `loop-review`, `loop-blocked` etc. as labels, and the
project Status field stays at its defaults (Todo, In Progress, Done).

### GraphQL mutations for single-select options don't work with user tokens
The `addProjectV2SingleSelectFieldOption` GraphQL mutation requires either
an organization-level context or a fine-grained PAT with the right mutation
path, and even then the mutation name varies by GitHub CLI version. **Workaround:**
skip custom project states entirely — labels are the mechanism for tracking
where issues/PRs are in the pipeline.

### Fine-grained PATs may lack `read:org` scope
GitHub fine-grained PATs default without `read:org`, which `gh project create`
needs to target an organization. **Workaround 1:** use
`--owner @me` instead to target your personal account. **Workaround 2:** switch
to a classic PAT via `gh auth login --with-token`, which includes `repo`,
`project`, and `admin:org` by default.

### Classic PAT missing `read:org` breaks project creation
A classic PAT without `read:org` scope fails with "Resource not accessible by
integration" when `gh project create` targets an organization. **Fix:** either
(1) go to GitHub → Settings → Developer settings → Personal access tokens →
edit the token and add the `read:org` scope, or (2) use `--owner @me` to
create the project under your personal account instead.

### Token expiration
GitHub tokens can expire or be revoked. If `gh` commands start failing with
401/403 errors:

```bash
gh auth login --with-token <<< "$YOUR_TOKEN"
gh auth status  # verify scopes are still valid
```
