const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const originalScript = path.join(__dirname, '..', 'scripts', 'bump-version.cjs');

const runFixture = (versionText) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'casino-version-'));
  try {
    const scripts = path.join(directory, 'scripts');
    const cards = path.join(directory, 'src', 'components', 'cards');
    fs.mkdirSync(scripts, { recursive: true });
    fs.mkdirSync(cards, { recursive: true });
    const script = path.join(scripts, 'bump-version.cjs');
    const footer = path.join(cards, 'AuthFooter.jsx');
    fs.copyFileSync(originalScript, script);
    fs.writeFileSync(footer, `Antes · ${versionText} · Después\n`, 'utf8');
    const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
    return { result, footer: fs.readFileSync(footer, 'utf8') };
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
};

test('incrementa una versión y preserva el resto del footer', () => {
  const { result, footer } = runFixture('Versión - 260.01.01');
  assert.equal(result.status, 0);
  assert.equal(footer, 'Antes · Versión - 260.02.01 · Después\n');
});

test('continúa el ciclo después de 260.99', () => {
  const { result, footer } = runFixture('Versión - 260.99.01');
  assert.equal(result.status, 0);
  assert.match(footer, /Versión - 260\.01\.02/);
});

test('rechaza versiones ausentes o duplicadas sin escribir', () => {
  for (const source of ['Sin versión', 'Versión - 260.01.01 y Versión - 260.01.01']) {
    const { result, footer } = runFixture(source);
    assert.notEqual(result.status, 0);
    assert.equal(footer, `Antes · ${source} · Después\n`);
  }
});
