---
name: gear-review
description: Review open PRs against their linked GitHub Issues and required GitHub checks, then post a three-group verdict with gear-loop labels. Use when asked to run gear-loop's reviewer or review its PR queue. Designed for /loop; never merges or pushes code.
---

# Gear-loop reviewer

One pass = one PR reviewed. Under `/loop`, each iteration runs this skill once.

## 1. Find a PR needing review

```bash
gh pr list --state open --json number,title,labels,isDraft,headRefOid,updatedAt,url
```

Skip drafts. For each PR, find the latest comment whose first line is
`gear-loop review of COMMIT_SHA`.

Skip a PR when that recorded SHA equals its current `headRefOid` and it already
has `loop-approved`, `loop-changes-requested`, or `loop-needs-human-review`. Review
it again when new commits landed after the recorded SHA. If nothing needs
review, say so and end the pass.

## 2. Read the contract and code

- Parse the linked issue identifier from `Closes #NNN` in the PR body and
  fetch the full GitHub issue, including comments and linked PRs. No linked
  issue is a must-fix finding.
- Read the full diff and every changed file in context.
- Review only against the linked issue: acceptance-criteria gaps, defects,
  broken data flow, unnecessary scope expansion, security problems, missing
  loading/error states, and code future agents will struggle to modify.
- Do not suggest unrelated improvements unless they are severe.

Every must-fix code finding starts with one of:

- `[AC-N]`: the PR does not satisfy that acceptance criterion
- `[DEFECT]`: the implementation is broken while staying inside scope
- `[SECURITY]`: a severe security issue blocks shipping
- `[CI]`: a required GitHub check failed

Non-goals are binding. If fixing a finding would require behavior excluded by
an `NG-N`, do not prescribe code. Record
`[SCOPE-CONFLICT AC-N ↔ NG-N]` with the exact contradiction and mark the PR for
human escalation.

## 3. Check merge evidence

Inspect the current PR head, mergeability, every check that ran, and which of
them are required:

```bash
gh pr view NUMBER --json headRefOid,mergeable,mergeStateStatus
gh pr checks NUMBER --json bucket,name,state,link
gh pr checks NUMBER --required --json bucket,name,state,link
```

Workflow checks are every check that ran on the head commit. Required checks
are the ones branch protection or a ruleset makes GitHub enforce before merge.
A repository can run workflow checks with no required checks, for example a
private repository on GitHub Free. Report both on the CI line in step 4, so a
reader never sees "not configured" when checks did run.

- If required checks are pending or mergeability is still unknown, report that
  the PR is waiting and end without posting a verdict or changing labels. A
  later loop pass will retry it.
- Failed required checks are `[CI]` must-fix findings.
- A merge conflict is a `[DEFECT]` must-fix finding.
- If the repository has no required checks, the workflow checks are the
  evidence: pending workflow checks mean the PR is waiting, and failed ones are
  `[CI]` must-fix findings.
- If the repository has no required checks, mark the PR for human escalation
  even when every workflow check passed, and do not apply `loop-approved`.
  gear-loop does not treat checks GitHub does not enforce as a merge gate.

Review the exact `headRefOid` used for this evidence. Re-fetch it immediately
before posting. If it changed, discard the review and start again on a future
pass.

## 4. Post one verdict

Post exactly one comment on the PR. Follow this template — every heading
marker (`##`) and every `<placeholder>` must appear in the final comment body.
**The `##` headings inside the template are comment content, not nested
sub-sections of this skill document.** Replace each `<...>` with concrete text.

```
gear-loop review of COMMIT_SHA

CI: workflow checks <passed (N of N) | failed: NAMES | none ran>. Required checks <passed | failed: NAMES | not configured>.
Mergeability: clean | conflicting

## Review

<one to two plain-language sentences describing what the PR does>

## 1. Must fix before merge

<None. OR a bulleted list of findings, each starting with [AC-N], [DEFECT],
[SECURITY], or [CI].>

## 2. Should fix soon

<None. OR a bulleted list of non-critical findings.>

## 3. Safe to merge

<Yes: automated review evidence is complete. OR No: reasons why a human decision is required.>
```

Then set labels based on the verdict, checking existing labels before removing
them so an absent label does not fail the command:

- No must-fix and no new escalation: add `loop-approved`; remove
  `loop-changes-requested`. Preserve a pre-existing `loop-needs-human-review` label
  because it may represent a separate high-risk human gate.
- Must-fix present: add `loop-changes-requested`; remove `loop-approved`.
- Scope conflict or no required CI: add `loop-needs-human-review`; remove both
  `loop-approved` and `loop-changes-requested`; set "Safe to merge" to
  `No: human decision required.`

The escalation path deliberately leaves the automated repair queue. A human
must resolve the reason, change the issue or repository configuration as
needed, and remove `loop-needs-human-review` before gear-loop reviews that unchanged
commit again.

## 5. Hard limits

- Never merge or enable auto-merge.
- Never push commits to the PR branch.
- Never approve or request changes through a formal GitHub review. Use one
  comment plus labels because the loop may run on the PR author's token and
  GitHub rejects self-reviews.
- `loop-approved` is evidence for a human, not merge authorization.
