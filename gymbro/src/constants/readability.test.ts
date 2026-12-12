/// <reference types="node" />
// GYM-255: the theme's colour pairs meet WCAG AA and its text and tap sizes meet the readability floor.
// Run by scripts/check-a11y.py (compiled to plain JavaScript, then `node --test`, 10 times).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contrast,
  contrastProblems,
  luminance,
  minimumContrast,
  over,
  parseColor,
  sizeProblems,
  themePairs,
} from './readability';
import { colors, fonts, textSize, touchTarget, type } from './tokens';

test('contrast math matches the WCAG reference values', () => {
  assert.equal(contrast('#000000', '#FFFFFF'), 21);
  assert.equal(contrast('#FFFFFF', '#000000'), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
  assert.ok(Math.abs(luminance('#FFFFFF') - 1) < 1e-9);
  assert.equal(luminance('#000000'), 0);
  // #767676 on white is the well-known lightest grey that passes 4.5:1.
  assert.ok(contrast('#767676', '#FFFFFF') >= 4.5);
  assert.ok(contrast('#777777', '#FFFFFF') < 4.5);
});

test('colours read as hex and rgba, and see-through colours lay over the one behind', () => {
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor('rgba(255,122,26,0.12)'), { r: 255, g: 122, b: 26, a: 0.12 });
  assert.throws(() => parseColor('orange'));
  const tint = over('rgba(255,122,26,0.5)', '#000000');
  assert.equal(Math.round(tint.r), 128);
  assert.equal(Math.round(tint.g), 61);
  assert.equal(tint.a, 1);
});

test('every theme colour pair meets WCAG AA', () => {
  assert.ok(themePairs.length >= 20, `only ${themePairs.length} pairs listed`);
  assert.deepEqual(contrastProblems(), []);
});

test("Ryan's bright orange and white stay as he chose them, and lettering on orange is bold", () => {
  assert.equal(colors.accent, '#FF7A1A');
  assert.equal(colors.text, '#FFFFFF');
  // White on this orange is under AA (about 2.6:1). Ryan chose it over a deeper orange (CLAUDE.md, Look),
  // so scripts/check-a11y.py lists it as a decided exception, and lettering on orange is kept bold.
  const white = contrast(colors.text, colors.accent);
  assert.ok(white > 2.5 && white < minimumContrast.body, `white on orange is ${white.toFixed(2)}:1`);
  assert.equal(type.tag.fontFamily, fonts.bodyBold);
  assert.equal(type.tag.color, colors.onAccent);
});

test('orange text on black passes as body text', () => {
  assert.ok(contrast(colors.accent, colors.background) >= minimumContrast.body);
  assert.ok(contrast(colors.accent, colors.surfaceRaised) >= minimumContrast.body);
});

test('the type scale meets the readability floor', () => {
  assert.equal(textSize.body, 15);
  assert.equal(textSize.label, 12);
  assert.equal(type.small.fontSize, 15);
  assert.equal(type.label.fontSize, 13);
  assert.equal(type.tag.fontSize, 13);
  assert.ok(type.body.fontSize >= textSize.body);
  assert.ok(type.bodyBold.fontSize >= textSize.body);
  assert.deepEqual(sizeProblems(), []);
});

test('the smallest tap size is 44 px', () => {
  assert.ok(touchTarget >= 44);
});

test('a failing pair is reported with its ratio', () => {
  const out = contrastProblems([{ name: 'grey on grey', fg: '#555555', bg: '#333333', kind: 'body' }]);
  assert.equal(out.length, 1);
  assert.match(out[0].detail, /needs 4\.5:1/);
  assert.deepEqual(contrastProblems([{ name: 'icon', fg: '#888888', bg: '#000000', kind: 'icon' }]), []);
});
