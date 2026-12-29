// Test trường hợp biên viết tay từ spec docs/specs/search-and-filter.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/tasks.json');
const { parseTaskFilter, filterTasks } = require('../src/utils/task-filter');

const parse = query => parseTaskFilter(new URLSearchParams(query));

test('parseTaskFilter: due_to là ngày không có thật là lỗi (tiêu chí 15)', () => {
  assert.equal(typeof parse('due_to=2026-02-30').error, 'string');
});

test('parseTaskFilter và filterTasks: khoảng hạn một ngày hợp lệ, trả đúng việc ngày đó (tiêu chí 11, 16)', () => {
  const parsed = parse('due_from=2026-12-10&due_to=2026-12-10');
  assert.deepStrictEqual(parsed, {
    filter: { q: '', done: null, assigneeId: null, dueFrom: '2026-12-10', dueTo: '2026-12-10' },
  });
  assert.deepStrictEqual(filterTasks(tasks, parsed.filter).map(t => t.id), [2]);
});

test('parseTaskFilter: assignee_id=0 là lỗi (tiêu chí 14)', () => {
  assert.equal(typeof parse('assignee_id=0').error, 'string');
});

test('parseTaskFilter và filterTasks: người phụ trách không có trong nhóm trả mảng rỗng, không lỗi (tiêu chí 13)', () => {
  const parsed = parse('assignee_id=9');
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.filter.assigneeId, 9);
  assert.deepStrictEqual(filterTasks(tasks, parsed.filter), []);
});

test('filterTasks: ô tìm chỉ có dấu cách trả đủ sáu việc (tiêu chí 5, 6)', () => {
  const parsed = parse('q=   ');
  assert.equal(parsed.error, undefined);
  assert.deepStrictEqual(filterTasks(tasks, parsed.filter).map(t => t.id), [1, 2, 3, 4, 5, 6]);
});
