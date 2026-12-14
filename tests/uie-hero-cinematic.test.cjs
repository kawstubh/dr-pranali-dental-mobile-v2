const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const sourcePath = path.join(__dirname, '..', 'temporary-sites', 'oralyn', 'uie', 'index.html');
const html = fs.readFileSync(sourcePath, 'utf8');

test('hero includes animated intelligence dataflow connections', () => {
  assert.ok(html.includes('class="uie-hero-dataflow"'));
  assert.ok(html.includes('@keyframes uieDataFlow'));
});

test('walkthrough includes four distinct visual scene panels', () => {
  for (const scene of ['understand', 'plan', 'coordinate', 'prepare']) {
    assert.ok(html.includes('data-film-visual="' + scene + '"'), 'missing ' + scene + ' visual');
  }
});

test('scene controller synchronizes the selected visual with scene controls', () => {
  assert.ok(html.includes('data-film-visual'));
  assert.ok(html.includes('data-scene'));
  assert.ok(html.includes('film-visual-active'));
});

test('motion respects reduced-motion preferences', () => {
  assert.match(html, /prefers-reduced-motion\s*:\s*reduce/);
  assert.ok(html.includes('uie-hero-dataflow'));
});
