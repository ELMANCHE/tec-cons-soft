import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

const workerSource = await readFile(
  new URL('../public/tasks.worker.js', import.meta.url),
  'utf8'
);

function runWorker(tasks, filter) {
  let result;
  const self = {
    postMessage(data) {
      result = data;
    }
  };
  runInNewContext(workerSource, { self, Date });
  self.onmessage({ data: { tasks, filter } });
  return result;
}

test('Web Worker filtra tareas completadas y las ordena por fecha descendente', () => {
  const tasks = [
    { id: 1, completed: true, created_at: '2026-01-01T10:00:00Z' },
    { id: 2, completed: false, created_at: '2026-01-03T10:00:00Z' },
    { id: 3, completed: true, created_at: '2026-01-02T10:00:00Z' }
  ];

  assert.deepEqual(
    Array.from(runWorker(tasks, 'completed'), (task) => task.id),
    [3, 1]
  );
  assert.deepEqual(
    Array.from(runWorker(tasks, 'pending'), (task) => task.id),
    [2]
  );
  assert.deepEqual(
    Array.from(runWorker(tasks, 'all'), (task) => task.id),
    [2, 3, 1]
  );
  assert.deepEqual(tasks.map((task) => task.id), [1, 2, 3]);
});
