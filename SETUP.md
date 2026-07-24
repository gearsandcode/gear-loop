# Gear-loop Setup Guide: GitHub Projects

This guide covers setting up GitHub Projects to work with gear-loop.

## Prerequisites

- The repository must have GitHub Projects enabled (enabled by default on public
  repos; on private repos, ensure Projects are enabled in **Settings →
  General**).
- A `GH_TOKEN` or `gh` CLI authenticated with `repo` (and `project` for
  project management if using the old Projects v2 GraphQL API).

## Step 1: Create or identify a project board

### Use an existing project

If the repository already has a project board, note its **project ID**. Find it
with:

```bash
gh api repos/OWNER/REPO/projects --jq '.[] | {name, id}'
```

### Create a new project

```bash
gh project create \
  --owner OWNER \
  --title "Gear-loop Board" \
  --description "Agent-driven development board for gear-loop"
```

This returns a project ID (e.g. `PVT_...`). Note it.

## Step 2: Configure project columns (states)

A gear-loop project board needs these columns at minimum. Rename or create them
as needed — the skills reference specific column names:

| Column name      | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| Backlog          | Newly created issues awaiting human review             |
| agent-ready      | Approved issues the builder can claim                  |
| In Progress      | Issues the builder is actively working on              |
| Review           | PRs open, awaiting automated review                    |
| Done             | Completed / merged                                     |

To add a column (classic project) or state (Projects v2):

### Projects v2 (new default)

First find the field ID for the "Status" field on your project:

```bash
PROJECT_ID="<project-id>"

# List fields to find the Status field ID
gh api graphql -f query='
  query($id: ID!) {
    node(id: $id) {
      ... on ProjectV2 {
        fields(first: 50) {
          nodes {
            name
            ... on ProjectV2SingleSelectField {
              id
              options { id name }
            }
          }
        }
      }
    }
  }
' -f id=$PROJECT_ID
```

Then add or rename states (options) on the Status field as needed. To create a
new state:

```bash
FIELD_ID="<status-field-id>"

gh api graphql -f query='
  mutation {
    projectV2SingleSelectFieldUpdate(input: {
      fieldId: $fieldId
      organizationId: "<org-id>"
      name: "Review"
    }) {
      projectV2 { id }
    }
  }
' -f fieldId=$FIELD_ID \
  -F organizationId="<org-id>" \
  --jq '.data.projectV2SingleSelectFieldUpdate.projectV2.id'
```

### Classic projects (alternative)

```bash
gh project column-list <PROJECT_ID>
gh project column-add <PROJECT_ID> --name "Review" --after-column-id <ID>
```

## Step 3: Create required repository labels

Gear-loop uses these labels on issues and PRs:

```bash
gh label create agent-ready --color "787878" --description "Ready for agent to build" || true
gh label create blocked --color "d73a4a" --description "Blocked — agent cannot proceed" || true
gh label create loop-approved --color "0e8a16" --description "gear-loop reviewer approved" || true
gh label create loop-changes-requested --color "d4c5f9" --description "Changes requested by gear-loop reviewer" || true
gh label create needs-human-review --color "bfd4f2" --description "Escalated — human decision required" || true
```

The `|| true` suppresses errors if labels already exist.

## Step 4: Set up the project fields for tracking

Add a **Number** field for "Issue Number" if you want to track it on project
items (optional). The skills primarily use the GitHub issue number and labels.

## Step 5: Verify the setup

```bash
# Check that labels exist
gh label list

# Check that project columns exist
gh project item-list <PROJECT_ID> --limit 5

# Create a test issue and verify it appears in the project
gh issue create --title "gear-loop test issue" --label "agent-ready" --body "Test"
gh project item-list <PROJECT_ID> --limit 10
```

## How the skills use GitHub Projects

### gear-spec
Creates a GitHub issue and adds it to the project board (in the `Backlog` or
`agent-ready` column depending on user preference). The skills use the `gh`
CLI to create the issue and the Projects v2 API to add a project card.

### gear-build
Finds `agent-ready` issues via `gh issue list --label agent-ready --label ~blocked`.
Claims an issue by assigning it and moving it to `In Progress` on the project
board. Moves the issue to `Review` (or leaves it in `In Progress`) when the PR
is open.

### gear-review
Reviews open PRs and sets `loop-approved`, `loop-changes-requested`, or
`needs-human-review` labels. The project board reflects the PR status through
the linked issue's movement.

## Troubleshooting

### "No agent-ready issues found" in builder
- Check `gh issue list --label agent-ready --label ~blocked` returns issues.
- Ensure the project board's `agent-ready` column contains the issues.

### Skills cannot add items to project
- Ensure your `GH_TOKEN` has `project` scope. Run `gh auth status` to verify.
- For Projects v2, you may need to grant the token access to the project
  explicitly via the project settings.

### Column names don't match
- The skills reference `agent-ready`, `In Progress`, and `Review`. If your
  board uses different names, edit the project to match or update the column
  name references in the skill files.

## Projects v1 vs Projects v2

GitHub is migrating from Projects v1 (classic) to Projects v2. This guide
targets Projects v2, which is now the default. If your org still uses v1, the
concepts are the same but the API endpoints differ:

| Operation              | Projects v2                         | Projects v1                     |
| --------------------- | ----------------------------------- | ------------------------------- |
| List projects          | `gh project list`                   | `gh api repos/OWNER/REPO/projects` |
| Add issue to project   | `gh project item-add <ID>`         | `gh api repos/OWNER/REPO/projects/PROJECT_ID/columns/COLUMN_ID/items -X POST -d '{"archived":false}'` |
| List columns/states    | `gh project fields`                | `gh api repos/OWNER/REPO/projects/PROJECT_ID/columns` |

If you're on v1, replace the `gh project` CLI commands with the corresponding
`gh api` calls above. The skills should be updated to use `gh api` directly if
your org has not migrated.
