import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, checkList } from './check.ts';

test('valid CIN', () => {
  const r = check('L17110MH1973PLC019786');
  assert.equal(r.valid, true);
  assert.equal(r.details['State'], 'Maharashtra');
});
test('fixes are applied and reported', () => {
  const r = check('  l17110 mh1973plc019786, ');
  assert.equal(r.valid, true);
  assert.equal(r.fixes.length, 3);
});
test('LLPIN without hyphen', () => assert.equal(check('aaa1234').value, 'AAA-1234'));
test('all errors reported together', () => assert.equal(check('X17110ZZ2099PLC019786', 2026).errors.length, 3));
test('letter O is not silently turned into zero', () => assert.equal(check('L1711OMH1973PLC019786').valid, false));
test('blank lines ignored', () => assert.equal(checkList('\n\n  \n').length, 0));
