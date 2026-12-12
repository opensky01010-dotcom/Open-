#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPORT_FILE = path.resolve(process.cwd(), 'emulator-security-report.json');
const TEST_FILE = 'tests/security.emulator.test.mjs';
const TEST_ABS_PATH = path.resolve(process.cwd(), TEST_FILE);

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection in run_ci_emulator_report.mjs:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception in run_ci_emulator_report.mjs:', err);
  process.exit(1);
});

function countExpectedTests(filePath) {
  try {
    const src = fs.readFileSync(filePath, 'utf8');
    const matches = src.match(/^\s*it\s*\(/gm);
    return matches ? matches.length : 0;
  } catch {
    return 0;
  }
}

try {
  if (fs.existsSync(REPORT_FILE)) {
    fs.unlinkSync(REPORT_FILE);
  }
} catch {
  // Ignore cleanup errors for stale report file
}

const expectedTestCount = countExpectedTests(TEST_ABS_PATH);
const localMochaBin = path.resolve(process.cwd(), 'node_modules/mocha/bin/mocha.js');
const useLocalMocha = fs.existsSync(localMochaBin);

const runnerCmd = useLocalMocha ? process.execPath : process.platform === 'win32' ? 'npx.cmd' : 'npx';
const runnerArgs = useLocalMocha
  ? [localMochaBin, TEST_FILE, '--exit', '--forbid-only', '--reporter', 'json', '--reporter-option', `output=${REPORT_FILE}`]
  : ['mocha', TEST_FILE, '--exit', '--forbid-only', '--reporter', 'json', '--reporter-option', `output=${REPORT_FILE}`];

const res = spawnSync(runnerCmd, runnerArgs, {
  encoding: 'utf8',
  maxBuffer: 20 * 1024 * 1024,
});

const rawStdout = res.stdout || '';
const rawStderr = res.stderr || '';

if (rawStderr.trim()) {
  console.error(rawStderr);
}

let report = null;
if (fs.existsSync(REPORT_FILE)) {
  try {
    report = JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'));
  } catch {
    report = null;
  }
}

if (!report && rawStdout.trim()) {
  try {
    const startIdx = rawStdout.indexOf('{');
    const endIdx = rawStdout.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      report = JSON.parse(rawStdout.slice(startIdx, endIdx + 1));
    }
  } catch {
    report = null;
  }
}

function writeSummaryAndReport(markdown, jsonPayload) {
  console.log(markdown);
  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, 'utf8');
    } catch (summaryErr) {
      console.error('Failed to append GITHUB_STEP_SUMMARY:', summaryErr?.message || summaryErr);
    }
  }
  fs.writeFileSync(REPORT_FILE, JSON.stringify(jsonPayload, null, 2), 'utf8');
  // Validate persisted JSON report is readable and parseable
  JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'));
}

if (!report || !Array.isArray(report.tests)) {
  const exitCode = typeof res.status === 'number' && res.status !== 0 ? res.status : 1;
  const errDetail =
    (res.error && res.error.message) ||
    rawStderr.trim() ||
    rawStdout.trim() ||
    'Mocha did not produce a valid JSON security report.';

  const errorMarkdown = [
    '## Live Job App — Firebase Emulator Security Test Runner Error',
    '',
    `- **Status:** FAIL (Runner exited with code ${exitCode})`,
    `- **Reason:** ${errDetail.replace(/[\r\n]+/g, ' ').slice(0, 500)}`,
    '',
  ].join('\n');

  try {
    writeSummaryAndReport(errorMarkdown, {
      error: errDetail,
      exitCode,
      expectedTests: expectedTestCount,
      tests: [],
      passes: [],
      failures: [],
    });
  } catch (writeErr) {
    console.error('Failed writing error report:', writeErr?.message || writeErr);
  }

  process.exit(exitCode);
}

const tests = Array.isArray(report.tests) ? report.tests : [];
const passed = Array.isArray(report.passes) ? report.passes : [];
const failed = Array.isArray(report.failures) ? report.failures : [];
const pending = Array.isArray(report.pending) ? report.pending : [];
const statsFailures = Number(report.stats?.failures ?? failed.length);
const statsPasses = Number(report.stats?.passes ?? passed.length);
const statsTests = Number(report.stats?.tests ?? tests.length);

// Detect hook failures (e.g., before/beforeEach/after) that Mocha records in failures[] outside tests[]
const testTitles = new Set(tests.map((t) => String(t.fullTitle || t.title || '')));
const hookFailures = failed.filter((f) => !testTitles.has(String(f.fullTitle || f.title || '')));

const countMismatch =
  tests.length === 0 ||
  (expectedTestCount > 0 && tests.length !== expectedTestCount) ||
  statsTests !== tests.length ||
  passed.length !== statsPasses ||
  passed.length + failed.length + pending.length < tests.length;

const hasRealFailure =
  failed.length > 0 ||
  statsFailures > 0 ||
  pending.length > 0 ||
  countMismatch ||
  passed.length !== tests.length ||
  (typeof res.status === 'number' && res.status !== 0) ||
  Boolean(res.error);

const lines = [
  '## Live Job App — Firebase Emulator Security Test Results',
  '',
  `- **Expected Tests:** ${expectedTestCount || tests.length}`,
  `- **Executed Tests:** ${tests.length}`,
  `- **PASS:** ${passed.length}`,
  `- **FAIL:** ${failed.length}`,
  `- **Pending / Skipped:** ${pending.length}`,
  `- **Mocha Runner Exit Code:** ${res.status ?? 0}`,
  `- **Duration:** ${report.stats?.duration ?? 0} ms`,
  '',
  '> Note: Expected `PERMISSION_DENIED` lines in Emulator debug logs come from negative `assertFails(...)` penetration tests confirming unauthorized actions are blocked. Actual failures only appear as **FAIL** below.',
  '',
  '| # | Security Test Case | Result | Details |',
  '|---|---|---|---|',
];

const rowsToPrint = [...tests, ...hookFailures];
rowsToPrint.forEach((t, idx) => {
  const isFail = Boolean(t.err && Object.keys(t.err).length > 0);
  const status = isFail ? 'FAIL' : 'PASS';
  const detail = isFail
    ? String(t.err.message || 'Assertion failed').replace(/[\r\n|]+/g, ' ').slice(0, 600)
    : `Completed (${t.duration ?? 0} ms)`;
  const title = String(t.fullTitle || t.title || '').replace(/\|/g, '/');
  lines.push(`| ${idx + 1} | ${title} | **${status}** | ${detail} |`);
});

if (failed.length > 0) {
  lines.push('', '### Failed Test & Hook Diagnostics');
  failed.forEach((f, idx) => {
    lines.push(
      `- **${idx + 1}. ${f.fullTitle || f.title}**`,
      `  - Error: ${String(f.err?.message || 'Unknown error').replace(/\r?\n/g, ' ')}`
    );
  });
}

if (pending.length > 0) {
  lines.push('', `### Skipped / Pending Tests Blocked (${pending.length})`, '- Skipping security tests is forbidden.');
}

if (countMismatch) {
  lines.push(
    '',
    '### Test Count Integrity Mismatch',
    `- Expected active tests: ${expectedTestCount}, Executed: ${tests.length}, Passed: ${passed.length}, Failed: ${failed.length}, Pending: ${pending.length}`
  );
}

if (res.status && res.status !== 0 && failed.length === 0) {
  lines.push(
    '',
    '### Runner Non-Zero Exit Diagnostic',
    `- Mocha exited with status ${res.status} despite ${failed.length} recorded test failures. Check stderr / emulator output above.`
  );
}

let finalExitCode = 0;
if (failed.length > 0) {
  finalExitCode = failed.length;
} else if (pending.length > 0 || countMismatch) {
  finalExitCode = 1;
} else if (typeof res.status === 'number' && res.status !== 0) {
  finalExitCode = res.status;
} else if (res.error || hasRealFailure) {
  finalExitCode = 1;
}

const enrichedReport = {
  ...report,
  verification: {
    expectedTestCount,
    executedTests: tests.length,
    passedCount: passed.length,
    failedCount: failed.length,
    pendingCount: pending.length,
    mochaExitCode: res.status ?? 0,
    finalExitCode,
    allPassed: !hasRealFailure && finalExitCode === 0,
  },
};

const summaryMarkdown = lines.join('\n') + '\n';
try {
  writeSummaryAndReport(summaryMarkdown, enrichedReport);
} catch (writeErr) {
  console.error('Failed to write/validate emulator-security-report.json:', writeErr?.message || writeErr);
  process.exit(1);
}

process.exit(finalExitCode);
