import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatDate, isOverdue, toDateInputValue } from '../src/utils/formatDate.js';

describe('formatDate helpers', () => {
  it('formats valid ISO dates in UTC without day-shift', () => {
    assert.equal(formatDate('2026-12-25T00:00:00.000Z'), 'Dec 25, 2026');
    assert.equal(formatDate(null), 'No due date');
    assert.equal(formatDate('not-a-date'), 'Invalid date');
  });

  it('converts ISO timestamps to YYYY-MM-DD input values', () => {
    assert.equal(toDateInputValue('2026-07-04T15:30:00.000Z'), '2026-07-04');
    assert.equal(toDateInputValue(null), '');
    assert.equal(toDateInputValue('invalid'), '');
  });

  it('detects overdue status accurately and ignores completed tasks', () => {
    assert.equal(isOverdue('2020-01-01T00:00:00.000Z', 'To Do'), true);
    assert.equal(isOverdue('2020-01-01T00:00:00.000Z', 'In Progress'), true);
    assert.equal(isOverdue('2020-01-01T00:00:00.000Z', 'Completed'), false);
    assert.equal(isOverdue('2099-01-01T00:00:00.000Z', 'To Do'), false);
    assert.equal(isOverdue(null, 'To Do'), false);
  });
});
