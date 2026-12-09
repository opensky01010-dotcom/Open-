#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const mochaBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const res = spawnSync(mochaBin, ['mocha', 'tests/security.emulator.test.mjs', '--reporter', 'json'], {
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
});

const rawStdout = res.stdout || '';
const rawStderr = res.stderr || '';
if (rawStderr.trim()) {
  console.error(rawStderr);
}

let report = null;
try {
  const firstBrace = rawStdout.indexOf('{');
  if (firstBrace !== -1) {
    report = JSON.parse(rawStdout.slice(firstBrace));
  }
} catch {
  report = null;
}

if (!report || !Array.isArray(report.tests)) {
  console.error('Could not parse Mocha JSON report. Raw output:');
  console.log(rawStdout);
  process.exit(res.status ?? 1);
}

fs.writeFileSync('emulator-security-report.json', JSON.stringify(report, null, 2), 'utf8');

const passed = report.passes || [];
const failed = report.failures || [];

const lines = [
  '## Live Job App — Firebase Emulator Security Test Results',
  '',
  `- **Total Tests:** ${report.tests.length}`,
  `- **PASS:** ${passed.length}`,
  `- **FAIL:** ${failed.length}`,
  `- **Duration:** ${report.stats?.duration ?? 0} ms`,
  '',
  '| # | Security Test Case | Result | Details |',
  '|---|---|---|---|',
];

report.tests.forEach((t, idx) => {
  const isFail = Boolean(t.err && Object.keys(t.err).length > 0);
  const status = isFail ? 'FAIL' : 'PASS';
  const detail = isFail ? String(t.err.message || 'Assertion failed').replace(/[\r\n|]+/g, ' ').slice(0, 140) : `Completed (${t.duration ?? 0} ms)`;
  const title = String(t.title || '').replace(/\|/g, '/');
  lines.push(`| ${idx + 1} | ${title} | **${status}** | ${detail} |`);
});

const summaryMarkdown = lines.join('\n') + '\n';
console.log(summaryMarkdown);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown, 'utf8');
}

process.exit(res.status ?? (failed.length > 0 ? 1 : 0));
