#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPORT_FILE = path.resolve(process.cwd(), 'emulator-security-report.json');
const TEST_FILE = 'tests/security.emulator.test.mjs';

try {
  if (fs.existsSync(REPORT_FILE)) {
    fs.unlinkSync(REPORT_FILE);
  }
} catch {
  // Ignore cleanup errors for stale report file
}

const localMochaBin = path.resolve(process.cwd(), 'node_modules/mocha/bin/mocha.js');
const useLocalMocha = fs.existsSync(localMochaBin);

const runnerCmd = useLocalMocha ? process.execPath : process.platform === 'win32' ? 'npx.cmd' : 'npx';
const runnerArgs = useLocalMocha
  ? [localMochaBin, TEST_FILE, '--reporter', 'json', '--reporter-option', `output=${REPORT_FILE}`]
  : ['mocha', TEST_FILE, '--reporter', 'json', '--reporter-option', `output=${REPORT_FILE}`];

const res = spawnSync(runnerCmd, runnerArgs, {
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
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
    if (startIdx !== -1) {
      report = JSON.parse(rawStdout.slice(startIdx));
      fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2), 'utf8');
    }
  } catch {
    report = null;
  }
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

  console.error(errorMarkdown);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, errorMarkdown, 'utf8');
  }

  try {
    fs.writeFileSync(
      REPORT_FILE,
      JSON.stringify({ error: errDetail, exitCode, tests: [], passes: [], failures: [] }, null, 2),
      'utf8'
    );
  } catch {
    // Ignore write failure
  }

  process.exit(exitCode);
}

const passed = Array.isArray(report.passes) ? report.passes : [];
const failed = Array.isArray(report.failures) ? report.failures : [];
const pending = Array.isArray(report.pending) ? report.pending : [];

const lines = [
  '## Live Job App — Firebase Emulator Security Test Results',
  '',
  `- **Total Tests:** ${report.tests.length}`,
  `- **PASS:** ${passed.length}`,
  `- **FAIL:** ${failed.length}`,
  `- **Pending / Skipped:** ${pending.length}`,
  `- **Duration:** ${report.stats?.duration ?? 0} ms`,
  '',
  '> Note: Expected `PERMISSION_DENIED` lines in Emulator debug logs come from negative `assertFails(...)` penetration tests confirming unauthorized actions are blocked. Actual failures only appear as **FAIL** below.',
  '',
  '| # | Security Test Case | Result | Details |',
  '|---|---|---|---|',
];

const rowsToPrint = report.tests.length > 0 ? report.tests : failed;
rowsToPrint.forEach((t, idx) => {
  const isFail = Boolean(t.err && Object.keys(t.err).length > 0);
  const status = isFail ? 'FAIL' : 'PASS';
  const detail = isFail
    ? String(t.err.message || 'Assertion failed').replace(/[\r\n|]+/g, ' ').slice(0, 260)
    : `Completed (${t.duration ?? 0} ms)`;
  const title = String(t.fullTitle || t.title || '').replace(/\|/g, '/');
  lines.push(`| ${idx + 1} | ${title} | **${status}** | ${detail} |`);
});

if (failed.length > 0) {
  lines.push('', '### Failed Test Diagnostics');
  failed.forEach((f, idx) => {
    lines.push(
      `- **${idx + 1}. ${f.fullTitle || f.title}**`,
      `  - Error: ${String(f.err?.message || 'Unknown error').replace(/\r?\n/g, ' ')}`
    );
  });
}

const summaryMarkdown = lines.join('\n') + '\n';
console.log(summaryMarkdown);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown, 'utf8');
}

const finalExitCode =
  failed.length > 0 ? failed.length : typeof res.status === 'number' ? res.status : 0;
process.exit(finalExitCode);
