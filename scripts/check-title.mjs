// Checks that a pull request title follows the format in CONTRIBUTING.md.
// The title comes from the PR_TITLE environment variable.
const types = ["feat", "fix", "docs", "refactor", "perf", "test", "ci", "chore"];
const format = new RegExp(`^(?:${types.join("|")})(?:\\([\\w./-]+\\))?!?: \\S.*$`);

const title = process.env.PR_TITLE ?? "";

if (!format.test(title)) {
  console.error(`Pull request title: ${JSON.stringify(title)}`);
  console.error("Expected format: type: summary, or type(scope): summary. Add ! before the colon when users must act.");
  console.error(`Types: ${types.join(", ")}`);
  console.error("Example: fix: keep failed issues out of the build queue");
  process.exit(1);
}

console.log("The pull request title follows the format.");
