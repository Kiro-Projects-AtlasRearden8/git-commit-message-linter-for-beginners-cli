# Git Commit Message Linter for Beginners

A beginner-friendly CLI tool that checks recent git commit messages for vagueness and explains why they're hard to understand later.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)

## Why This Matters

Vague commit messages like "fix stuff", "update", or "minor changes" make it nearly impossible to understand what changed when you (or your teammates) need to debug or review history months later.

This tool helps you write commit messages that are:
- **Clear** - What changed?
- **Specific** - Why did it change?
- **Useful** - Easy to understand later

## Installation

### As a Global CLI Tool

```bash
npm install -g git-commit-message-linter-for-beginners-cli
```

### As a Local Dependency

```bash
npm install --save-dev git-commit-message-linter-for-beginners-cli
```

## Usage

### Check Your Recent Commits

```bash
git-lint-commit
```

This checks the last 5 commits and explains any issues it finds.

### Get Help

```bash
git-lint-commit --help
```

## Examples

### Bad Commit Messages

| Message | Why It's Bad | Better Alternative |
|---------|-------------|-------------------|
| `fix stuff` | What stuff? | `fix: prevent form submission with invalid email format` |
| `update` | What was updated? | `update: add password strength indicator to signup form` |
| `minor changes` | What changed and why? | `refactor: simplify user profile validation logic` |
| `code change` | What changed? Why does it matter? | `feat: add rate limiting to prevent brute force login` |
| `fix bug` | Which bug? What was broken? | `fix: handle null response from API timeout after 30s` |

### Good Commit Messages

Use the format: `type: description`

| Type | Purpose | Example |
|------|---------|---------|
| `feat` | New feature | `feat: add dark mode toggle with system preference detection` |
| `fix` | Bug fix | `fix: authentication timeout for expired sessions` |
| `refactor` | Code restructuring | `refactor: extract authentication logic into separate module` |
| `style` | Formatting | `style: fix indentation and line endings across project` |
| `docs` | Documentation | `docs: add API endpoint documentation for user registration` |
| `test` | Tests | `test: add unit tests for password reset functionality` |
| `chore` | Maintenance | `chore: update Node.js version to 20.x in CI config` |

## How It Works

This linter checks commit messages against common anti-patterns:

1. **Too short** - Less than 5 characters
2. **Too long** - Over 100 characters
3. **Vague verbs** - "fix", "update", "change" without context
4. **Missing format** - Not following `type: description` pattern

For each issue, it explains *why* the message is problematic and suggests a specific improvement.

## Author

**Asdale Dynamics, LLC**

- GitHub: [dylanasdale.github.io](https://dylanasdale.github.io)
- Book: [The Massive AI Manual](https://github.com/dylanasdale/themassiveaimanual)

## License

Copyright (c) 2026 Asdale Dynamics, LLC

MIT License - see the [LICENSE](LICENSE) file for details.