#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

// Commit message anti-patterns with explanations and suggestions
const ANTI_PATTERNS = [
  {
    pattern: /^(fix|fixes|fixed|update|updated|updates|refactor|change|changed|modify|modified|test|tests|docs|style|perf|chore|revert|build|ci|merge|wip|tweak)\s*$/i,
    reason: "Too vague - doesn't explain what was fixed, updated, or changed",
    suggestion: "Add specifics: 'fix: authentication timeout for expired sessions'"
  },
  {
    pattern: /^fix\s+stuff$/i,
    reason: "'fix stuff' tells nothing about what was actually fixed",
    suggestion: "Describe the specific issue: 'fix: prevent form submission with invalid email format'"
  },
  {
    pattern: /^update$/i,
    reason: "'update' alone doesn't say what was updated",
    suggestion: "Specify what changed: 'update: add password strength indicator to signup form'"
  },
  {
    pattern: /^minor\s+changes?$/i,
    reason: "'minor changes' is meaningless - future you won't remember what was minor",
    suggestion: "List the actual changes: 'refactor: simplify user profile validation logic'"
  },
  {
    pattern: /^code\s+change(s)?$/i,
    reason: "'code change' explains nothing about the purpose or impact",
    suggestion: "Explain the purpose: 'add: rate limiting to prevent brute force login attempts'"
  },
  {
    pattern: /^fix\s+(bug|bugs)$/i,
    reason: "Saying 'fixed bug(s)' without details makes debugging history nearly impossible",
    suggestion: "Describe the bug and fix: 'fix: handle null response from API timeout'"
  },
  {
    pattern: /^(update|fix|add|remove|refactor|cleanup)\b/i,
    reason: "Starting with a verb without context is like saying 'I did something' without saying what",
    suggestion: "Use the format: 'type: what was done and why' - e.g., 'feat: add dark mode toggle'"
  },
  {
    pattern: /^merge/i,
    reason: "'merge' doesn't explain what was merged or why",
    suggestion: "Include the branch purpose: 'merge: integrate payment gateway feature branch'"
  },
  {
    pattern: /^wip$/i,
    reason: "WIP commits should be squashed before merging - they clutter history",
    suggestion: "Keep work in progress local, then write a proper commit when complete"
  },
  {
    pattern: /^refactor$/i,
    reason: "'refactor' alone doesn't say what was refactored or why",
    suggestion: "Be specific: 'refactor: extract authentication logic into separate module'"
  },
  {
    pattern: /^cleanup$/i,
    reason: "'cleanup' is a code smell - it doesn't explain what was cleaned or why it matters",
    suggestion: "Describe the improvement: 'refactor: remove unused dependencies and optimize imports'"
  },
  {
    pattern: /^chore$/i,
    reason: "'chore' alone is too generic",
    suggestion: "Specify what chore: 'chore: update Node.js version to 20.x in CI config'"
  },
  {
    pattern: /^test$/i,
    reason: "'test' doesn't say what was tested",
    suggestion: "Add context: 'test: add unit tests for password reset functionality'"
  },
  {
    pattern: /^docs$/i,
    reason: "'docs' doesn't say what documentation was updated",
    suggestion: "Be specific: 'docs: add API endpoint documentation for user registration'"
  },
  {
    pattern: /^style$/i,
    reason: "'style' alone doesn't explain the styling changes",
    suggestion: "Describe the change: 'style: fix indentation and line endings across project'"
  },
  {
    pattern: /^perf$/i,
    reason: "'perf' alone doesn't say what was optimized or the impact",
    suggestion: "Add details: 'perf: reduce database query time from 2s to 200ms'"
  },
  {
    pattern: /^build$/i,
    reason: "'build' doesn't explain what build system or dependency changes",
    suggestion: "Be specific: 'build: upgrade webpack to v5 and update configuration'"
  },
  {
    pattern: /^ci$/i,
    reason: "'ci' alone doesn't say what CI changes were made",
    suggestion: "Describe the changes: 'ci: add automated deployment step for production environment'"
  },
  {
    pattern: /^revert$/i,
    reason: "'revert' should include what was reverted and why",
    suggestion: "Include context: 'revert: undo previous commit due to security vulnerability'"
  },
  {
    pattern: /^release$/i,
    reason: "'release' alone doesn't say which version or what changed",
    suggestion: "Add version info: 'release: v1.2.0 with new dashboard and analytics'"
  },
  {
    pattern: /^init$/i,
    reason: "'init' is too generic for initial project setup",
    suggestion: "Describe what was initialized: 'chore: initialize project with Express and TypeScript'"
  },
  {
    pattern: /^config$/i,
    reason: "'config' doesn't say what configuration was changed",
    suggestion: "Be specific: 'chore: add environment variables for database connection'"
  }
];

function getRecentCommits(limit = 5) {
  try {
    const command = `git log -${limit} --pretty=format:"%s"`;
    const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' });
    return output.trim().split('\n').filter(msg => msg.trim() !== '');
  } catch (error) {
    if (error.message.includes("fatal: your current branch")) {
      console.log("No commits yet. Create your first commit to test this linter!");
      return [];
    }
    throw error;
  }
}

function analyzeCommitMessage(message) {
  const issues = [];

  // Skip merge commits (usually auto-generated)
  if (message.startsWith('Merge')) {
    return issues;
  }

  // Skip very short messages (likely placeholders)
  if (message.length < 5) {
    issues.push({
      type: 'too-short',
      reason: "Commit message is too short to be meaningful",
      suggestion: "Write at least 8-10 words describing what changed and why"
    });
    return issues;
  }

  for (const antiPattern of ANTI_PATTERNS) {
    if (antiPattern.pattern.test(message)) {
      issues.push({
        type: 'anti-pattern',
        patternMatch: antiPattern.pattern.toString(),
        reason: antiPattern.reason,
        suggestion: antiPattern.suggestion
      });
    }
  }

  // Check for excessive length
  if (message.length > 100) {
    issues.push({
      type: 'too-long',
      reason: "Commit message is too long - hard to read in history",
      suggestion: "Keep messages under 100 characters. If you need more, use the commit body."
    });
  }

  // Check for missing scope
  if (!/:/.test(message) && !message.match(/^(feat|fix|refactor|style|docs|test|chore|perf|build|ci|revert|release)\b/i)) {
    if (issues.length === 0) {
      issues.push({
        type: 'missing-format',
        reason: "Commit message doesn't follow a conventional format",
        suggestion: "Use: 'type: description' format, e.g., 'feat: add user authentication'"
      });
    }
  }

  return issues;
}

function printResults(commits) {
  let totalIssues = 0;
  let commitsWithIssues = 0;

  console.log('\n=== Git Commit Message Linter ===\n');

  if (commits.length === 0) {
    console.log('No recent commits found.\n');
    return;
  }

  console.log(`Checked ${commits.length} recent commit(s):\n`);

  commits.forEach((commit, index) => {
    const issues = analyzeCommitMessage(commit);
    
    if (issues.length > 0) {
      commitsWithIssues++;
      totalIssues += issues.length;
      
      console.log(`Commit ${index + 1}: "${commit}"`);
      console.log(`  ⚠️  ${issues.length} issue(s) found:\n`);
      
      issues.forEach((issue, i) => {
        console.log(`  ${i + 1}. ${issue.reason}`);
        console.log(`     💡 Suggestion: ${issue.suggestion}`);
      });
      
      console.log('');
    }
  });

  console.log('--- Summary ---');
  console.log(`Total commits checked: ${commits.length}`);
  console.log(`Commits with issues: ${commitsWithIssues}`);
  console.log(`Total issues found: ${totalIssues}`);
  
  if (commitsWithIssues === 0) {
    console.log('\n✅ All commit messages are clear and descriptive!');
  } else {
    console.log('\n📝 Tip: Run with --fix to see examples of better commit messages');
  }
}

function printHelp() {
  console.log(`
Git Commit Message Linter for Beginners

A simple tool that checks recent git commit messages for vagueness
and explains why they're hard to understand later.

Usage:
  git-lint-commit              Check last 5 commits
  git-lint-commit --help       Show this help message

Examples of bad commit messages:
  ❌ "fix stuff" - What stuff?
  ❌ "update" - What was updated?
  ❌ "minor changes" - What changed?
  ❌ "code change" - What changed and why?

Examples of good commit messages:
  ✅ "fix: prevent form submission with invalid email format"
  ✅ "add: dark mode toggle with system preference detection"
  ✅ "refactor: extract authentication logic into separate module"

Author: Asdale Dynamics, LLC
`);
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  try {
    // Check if we're in a git repository
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'pipe', encoding: 'utf8' });
    
    const commits = getRecentCommits(5);
    printResults(commits);
  } catch (error) {
    if (error.message.includes("fatal: not a git repository")) {
      console.log("This is not a git repository. Initialize git first with: git init");
      process.exit(1);
    }
    console.error("Error:", error.message);
    process.exit(1);
  }
}

main();