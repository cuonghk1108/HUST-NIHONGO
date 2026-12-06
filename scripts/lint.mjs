import fs from 'node:fs';
import path from 'node:path';
import { transform } from 'esbuild';
import { Linter } from 'eslint';

const ROOT = process.cwd();
const TARGETS = ['src', 'server', 'tests', 'server.ts'];
const VALID_EXT = new Set(['.ts', '.tsx', '.js', '.mjs']);

function collectFiles(entry) {
  const full = path.resolve(ROOT, entry);
  if (!fs.existsSync(full)) return [];
  const stat = fs.statSync(full);
  if (stat.isFile()) return VALID_EXT.has(path.extname(full)) ? [full] : [];
  const out = [];
  for (const name of fs.readdirSync(full)) {
    if (name === 'node_modules' || name === 'dist') continue;
    out.push(...collectFiles(path.join(entry, name)));
  }
  return out;
}

const linter = new Linter();
const files = TARGETS.flatMap(collectFiles);
let errorCount = 0;
let warningCount = 0;

for (const filePath of files) {
  const rel = path.relative(ROOT, filePath);
  const source = fs.readFileSync(filePath, 'utf-8');
  const ext = path.extname(filePath);
  const loader = ext === '.tsx' ? 'tsx' : ext === '.ts' ? 'ts' : 'js';

  // Custom security & brand static guards
  if (rel.startsWith('src') && source.includes('LOGO_216aca9d.png')) {
    console.error(`✖ ${rel}: Legacy AI Studio logo reference found (must use /logo.png)`);
    errorCount += 1;
  }
  if (rel.startsWith('src') && /localStorage\.setItem\([^)]*(access_token|refresh_token|jwt)/i.test(source)) {
    console.error(`✖ ${rel}: Sensitive auth token must NOT be persisted in localStorage`);
    errorCount += 1;
  }

  let jsCode = source;
  if (loader === 'ts' || loader === 'tsx') {
    const transformed = await transform(source, {
      loader,
      jsx: 'preserve',
      format: 'esm',
      target: 'es2022',
    });
    jsCode = transformed.code;
  }

  // Strip JSX for Espree if tsx by using automatic transform
  if (loader === 'tsx') {
    const transformed = await transform(source, {
      loader: 'tsx',
      jsx: 'automatic',
      format: 'esm',
      target: 'es2022',
    });
    jsCode = transformed.code;
  }

  const messages = linter.verify(
    jsCode,
    [
      {
        languageOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
        },
        rules: {
          'no-debugger': 'error',
          'no-eval': 'error',
          'no-implied-eval': 'error',
          'no-var': 'error',
          'prefer-const': 'warn',
          eqeqeq: ['error', 'always', { null: 'ignore' }],
          'no-dupe-keys': 'error',
          'no-duplicate-case': 'error',
          'no-unreachable': 'error',
          'no-unsafe-finally': 'error',
          'use-isnan': 'error',
          'valid-typeof': 'error',
        },
      },
    ],
    { filename: rel }
  );

  for (const m of messages) {
    if (m.severity === 2) {
      console.error(`✖ ${rel}:${m.line}:${m.column} [${m.ruleId}] ${m.message}`);
      errorCount += 1;
    } else if (m.severity === 1) {
      warningCount += 1;
    }
  }
}

console.log(`ESLint checked ${files.length} files — ${errorCount} errors, ${warningCount} warnings.`);
if (errorCount > 0) {
  process.exit(1);
}
