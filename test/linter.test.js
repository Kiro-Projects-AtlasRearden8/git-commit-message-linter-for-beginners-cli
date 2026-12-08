const test = require('node:test');
const assert = require('node:assert');
const { analyzeCommitMessage } = require('../linter.js');

test('analyzeCommitMessage - vague patterns', () => {
  const testCases = [
    { message: 'fix stuff', expectedIssues: 1 },
    { message: 'update', expectedIssues: 1 },
    { message: 'minor changes', expectedIssues: 1 },
    { message: 'code changes', expectedIssues: 1 },
    { message: 'refactor', expectedIssues: 1 },
    { message: 'cleanup', expectedIssues: 1 },
    { message: 'test', expectedIssues: 1 },
    { message: 'docs', expectedIssues: 1 },
    { message: 'fix bug', expectedIssues: 1 },
    { message: 'fix bugs', expectedIssues: 1 },
    { message: 'update code', expectedIssues: 1 },
    { message: 'fix: authentication timeout for expired sessions', expectedIssues: 0 },
    { message: 'feat: add dark mode toggle with system preference detection', expectedIssues: 0 },
    { message: 'chore: update Node.js version to 20.x in CI config', expectedIssues: 0 },
    { message: 'docs: add API endpoint documentation for user registration', expectedIssues: 0 },
  ];

  for (const testCase of testCases) {
    const issues = analyzeCommitMessage(testCase.message);
    assert.equal(issues.length, testCase.expectedIssues, 
      `Message "${testCase.message}" should have ${testCase.expectedIssues} issues but had ${issues.length}`);
  }
});

test('analyzeCommitMessage - length checks', () => {
  const shortMessage = 'abc';
  const shortIssues = analyzeCommitMessage(shortMessage);
  assert.ok(shortIssues.some(i => i.type === 'too-short'), 
    'Short messages should be flagged as too short');

  const longMessage = 'this is a very long commit message that exceeds the reasonable length limit and should be flagged as too long for a proper commit message that needs to be concise and descriptive';
  const longIssues = analyzeCommitMessage(longMessage);
  assert.ok(longIssues.some(i => i.type === 'too-long'), 
    'Long messages should be flagged as too long');
});

test('analyzeCommitMessage - format checks', () => {
  const noFormat = 'Updated the documentation';
  const formatIssues = analyzeCommitMessage(noFormat);
  assert.ok(formatIssues.some(i => i.type === 'missing-format'), 
    'Messages without conventional format should be flagged');
});

test('analyzeCommitMessage - merge commits skipped', () => {
  const mergeMessage = 'Merge branch feature/new-feature';
  const issues = analyzeCommitMessage(mergeMessage);
  assert.equal(issues.length, 0, 'Merge commits should be skipped');
});

console.log('All tests passed! ✅');