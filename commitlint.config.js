// commitlint.config.js
module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "subject-case": [2, "never", ["sentence-case"]],
    "type-enum": [2, "always", ["feature", "fixes", "docs", "style", "refactor", "test", "chore"]],
  },
};
