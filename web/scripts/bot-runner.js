#!/usr/bin/env node
/**
 * AudioSphere Test Bot Runner
 * ===========================
 * Runs all Playwright tests, parses results, and prints a formatted dashboard.
 * Usage: npm run bot
 */

import { execSync, spawn } from 'child_process';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT      = join(__dirname, '..');
const RESULTS   = join(ROOT, 'test-results', 'results.json');

// ANSI colours
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  grey:   '\x1b[90m',
  bg_green: '\x1b[42m\x1b[30m',
  bg_red:   '\x1b[41m\x1b[97m',
};

const bold   = s => `${C.bold}${s}${C.reset}`;
const green  = s => `${C.green}${s}${C.reset}`;
const red    = s => `${C.red}${s}${C.reset}`;
const yellow = s => `${C.yellow}${s}${C.reset}`;
const cyan   = s => `${C.cyan}${s}${C.reset}`;
const grey   = s => `${C.grey}${s}${C.reset}`;

// ─────────────────────────────────────────────────────────────────────────────

function printBanner() {
  console.log('');
  console.log(bold(cyan('╔══════════════════════════════════════════════════════════╗')));
  console.log(bold(cyan('║          🎵  AudioSphere Test Bot v1.0                  ║')));
  console.log(bold(cyan('║          Automated feature verification suite            ║')));
  console.log(bold(cyan('╚══════════════════════════════════════════════════════════╝')));
  console.log('');
}

function printSection(name) {
  console.log('');
  console.log(bold(cyan(`── ${name} ─────────────────────────────────────────────────`)));
}

function statusIcon(status) {
  switch (status) {
    case 'passed':  return green('✓');
    case 'failed':  return red('✗');
    case 'skipped': return yellow('⊘');
    case 'timedOut': return red('⏱');
    default:        return grey('?');
  }
}

function statusLabel(status) {
  switch (status) {
    case 'passed':   return green('PASS');
    case 'failed':   return red('FAIL');
    case 'skipped':  return yellow('SKIP');
    case 'timedOut': return red('TIMEOUT');
    default:         return grey(status.toUpperCase());
  }
}

function formatDuration(ms) {
  if (ms < 1000)  return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
}

function printResults(json) {
  const suites = json.suites ?? [];

  const allTests = [];

  // Flatten test results by suite
  for (const suite of suites) {
    const suiteName = suite.title || suite.file || 'Unknown';

    // Tests can be at suite level or in nested describe blocks
    const tests = gatherTests(suite, suiteName);
    allTests.push(...tests);
  }

  // Group by describe/suite name
  const groups = {};
  for (const t of allTests) {
    const key = t.suiteName;
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  }

  for (const [groupName, tests] of Object.entries(groups)) {
    printSection(groupName);

    for (const t of tests) {
      const icon  = statusIcon(t.status);
      const label = statusLabel(t.status);
      const dur   = grey(formatDuration(t.duration));
      const name  = t.status === 'failed' ? bold(t.title) : t.title;

      console.log(`  ${icon} ${name.padEnd(60)} ${label} ${dur}`);

      // Print first error line if failed
      if (t.status === 'failed' && t.error) {
        const firstLine = t.error.split('\n').find(l => l.trim()) ?? '';
        console.log(`       ${red('↳')} ${grey(firstLine.trim().slice(0, 100))}`);
      }
    }
  }

  return allTests;
}

function gatherTests(suite, suiteName, depth = 0) {
  const tests = [];
  const name  = depth === 0 ? suiteName : (suite.title || suiteName);

  // Direct test specs
  for (const spec of suite.specs ?? []) {
    for (const result of spec.tests ?? []) {
      const r = result.results?.[0];
      tests.push({
        suiteName: name,
        title:     spec.title,
        status:    r?.status   ?? 'unknown',
        duration:  r?.duration ?? 0,
        error:     r?.error?.message ?? null,
      });
    }
  }

  // Nested suites (describe blocks)
  for (const child of suite.suites ?? []) {
    tests.push(...gatherTests(child, child.title || name, depth + 1));
  }

  return tests;
}

function printSummary(allTests, startTime) {
  const passed  = allTests.filter(t => t.status === 'passed').length;
  const failed  = allTests.filter(t => t.status === 'failed').length;
  const skipped = allTests.filter(t => t.status === 'skipped').length;
  const total   = allTests.length;
  const elapsed = Date.now() - startTime;

  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;

  console.log('');
  console.log(bold(cyan('╔══════════════════════════════════════════════════════════╗')));
  console.log(bold(cyan('║                     TEST SUMMARY                        ║')));
  console.log(bold(cyan('╠══════════════════════════════════════════════════════════╣')));
  console.log(`  ${bold('Total:')}     ${total} tests`);
  console.log(`  ${bold('Passed:')}    ${green(passed + ' ✓')}`);
  if (failed  > 0) console.log(`  ${bold('Failed:')}    ${red(failed + ' ✗')}`);
  if (skipped > 0) console.log(`  ${bold('Skipped:')}   ${yellow(skipped + ' ⊘')}`);
  console.log(`  ${bold('Pass Rate:')} ${passRate >= 80 ? green(passRate + '%') : red(passRate + '%')}`);
  console.log(`  ${bold('Duration:')} ${formatDuration(elapsed)}`);
  console.log('');

  // Verdict
  if (failed === 0) {
    console.log(`  ${C.bg_green}  ✅  ALL TESTS PASSED — AudioSphere is working correctly!  ${C.reset}`);
  } else {
    console.log(`  ${C.bg_red}  ❌  ${failed} TEST(S) FAILED — see details above  ${C.reset}`);
    console.log('');
    console.log(grey('  Run `npm run test:report` to open the full HTML report.'));
    console.log(grey('  Run `npm run test:headed` to watch tests run in the browser.'));
  }

  console.log(bold(cyan('╚══════════════════════════════════════════════════════════╝')));
  console.log('');

  return failed;
}

// ─────────────────────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  printBanner();

  // Ensure output directory exists
  mkdirSync(join(ROOT, 'test-results'), { recursive: true });

  const startTime = Date.now();
  console.log(`${bold('⏳')} Running all AudioSphere tests...`);
  console.log(grey('   (Starting Vite dev server if not already running)'));
  console.log('');

  // Run playwright tests
  let playwrightExitCode = 0;
  try {
    execSync('npx playwright test --reporter=list,json', {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: join(ROOT, 'test-results', 'results.json') },
    });
  } catch (err) {
    playwrightExitCode = err.status ?? 1;
  }

  // Parse results
  if (!existsSync(RESULTS)) {
    console.log(red('\n❌ No test results found. Did the server start correctly?'));
    process.exit(1);
  }

  let json;
  try {
    json = JSON.parse(readFileSync(RESULTS, 'utf8'));
  } catch {
    console.log(red('\n❌ Could not parse test results JSON.'));
    process.exit(1);
  }

  const allTests = printResults(json);
  const failures = printSummary(allTests, startTime);

  process.exit(failures > 0 ? 1 : 0);
}

main().catch(err => {
  console.error(red('\nBot runner crashed: ' + err.message));
  process.exit(1);
});
