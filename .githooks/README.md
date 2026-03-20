# Git Hooks for Should I Be Trading?

This directory contains Git hooks that automatically enforce project conventions.

## Active Hooks

### `pre-commit`
Runs before every commit and checks:

1. **Unstaged files** - Warns if you have unstaged changes and offers to add them
2. **Untracked files** - Warns if you have untracked files and offers to add them
3. **Git user** (optional) - Checks git user if environment variables are set

**For maintainers:** To enable git user checks, set environment variables:
```bash
export GIT_HOOK_USER="your-username"
export GIT_HOOK_EMAIL="your-email@example.com"
```

### `commit-msg`
Runs when you create a commit message and validates:

1. **Conventional Commits format** - Ensures message follows `type(scope): subject`
2. **Valid types** - Only allows: feat, fix, docs, style, refactor, perf, test, chore

**Examples of valid messages:**
```bash
feat(scoring): add McClellan Oscillator
fix(dashboard): correct sector heatmap rendering
docs(readme): update installation guide
chore(deps): bump next to v16.3.0
```

## Setup

Hooks are automatically installed when you run:
```bash
npm install
```

Or manually:
```bash
npm run setup:hooks
```

## Bypass Hooks (Not Recommended)

If you need to bypass hooks temporarily:
```bash
git commit --no-verify
```

⚠️ **Warning:** Only use this if you know what you're doing!
