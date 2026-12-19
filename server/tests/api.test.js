import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Task from '../models/Task.js';

let mongoServer;
let server;
let baseUrl;

const apiRequest = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  return { status: response.status, body };
};

describe('DevTrack REST API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri());
    const app = createApp({ clientUrl: 'http://localhost:5173' });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health reports connected database with HTTP 200', async () => {
    const res = await apiRequest('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('GET /api/tasks returns an empty array initially', async () => {
    const res = await apiRequest('/api/tasks');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 0);
    assert.deepEqual(res.body.data, []);
  });

  it('GET /api/dashboard/stats returns zeroed metrics on empty DB', async () => {
    const res = await apiRequest('/api/dashboard/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.totalTasks, 0);
    assert.equal(res.body.data.pendingTasks, 0);
    assert.equal(res.body.data.inProgressTasks, 0);
    assert.equal(res.body.data.completedTasks, 0);
    assert.equal(res.body.data.highPriorityTasks, 0);
    assert.deepEqual(res.body.data.recentTasks, []);
  });

  it('handles full CRUD workflow (create, read, update, delete)', async () => {
    // CREATE
    const created = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Build login error banner',
        description: 'Display accessible validation errors below the sign-in form.',
        status: 'To Do',
        priority: 'High',
        dueDate: '2026-12-30',
      }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    assert.equal(created.body.data.title, 'Build login error banner');
    assert.equal(created.body.data.status, 'To Do');
    assert.equal(created.body.data.priority, 'High');
    assert.ok(created.body.data._id);
    assert.ok(created.body.data.createdAt);

    const taskId = created.body.data._id;

    // READ BY ID
    const fetched = await apiRequest(`/api/tasks/${taskId}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.data._id, taskId);
    assert.equal(fetched.body.data.title, 'Build login error banner');

    // UPDATE
    const updated = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: 'Build accessible login error banner',
        status: 'Completed',
        priority: 'Medium',
      }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.title, 'Build accessible login error banner');
    assert.equal(updated.body.data.status, 'Completed');
    assert.equal(updated.body.data.priority, 'Medium');

    // DELETE
    const deleted = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data._id, taskId);

    // CONFIRM GONE
    const missing = await apiRequest(`/api/tasks/${taskId}`);
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
  });

  it('rejects invalid create payloads with HTTP 400 and field errors', async () => {
    const missingTitle = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ description: 'Missing title' }),
    });
    assert.equal(missingTitle.status, 400);
    assert.equal(missingTitle.body.success, false);
    assert.ok(missingTitle.body.errors.some((e) => e.field === 'title'));

    const shortTitle = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'ab' }),
    });
    assert.equal(shortTitle.status, 400);

    const badEnumsAndDate = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Valid title',
        status: 'Blocked',
        priority: 'Urgent',
        dueDate: 'not-a-date',
      }),
    });
    assert.equal(badEnumsAndDate.status, 400);
    assert.equal(badEnumsAndDate.body.errors.length, 3);
  });

  it('rejects empty update payloads and malformed JSON', async () => {
    const created = await apiRequest('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ title: 'Update validation task' }),
    });
    const taskId = created.body.data._id;

    const emptyUpdate = await apiRequest(`/api/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({}),
    });
    assert.equal(emptyUpdate.status, 400);

    const malformedJson = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"title": "broken',
    });
    assert.equal(malformedJson.status, 400);
    const jsonErr = await malformedJson.json();
    assert.equal(jsonErr.success, false);

    await Task.deleteMany({});
  });

  it('handles invalid ObjectId and nonexistent valid ObjectId properly', async () => {
    const invalidIdGet = await apiRequest('/api/tasks/not-a-valid-id');
    assert.equal(invalidIdGet.status, 400);
    assert.match(invalidIdGet.body.message, /Invalid task ID/i);

    const invalidIdPut = await apiRequest('/api/tasks/12345', {
      method: 'PUT',
      body: JSON.stringify({ status: 'Completed' }),
    });
    assert.equal(invalidIdPut.status, 400);

    const invalidIdDelete = await apiRequest('/api/tasks/abc', { method: 'DELETE' });
    assert.equal(invalidIdDelete.status, 400);

    const nonexistentId = '507f1f77bcf86cd799439011';
    const notFoundGet = await apiRequest(`/api/tasks/${nonexistentId}`);
    assert.equal(notFoundGet.status, 404);
    const notFoundPut = await apiRequest(`/api/tasks/${nonexistentId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Completed' }),
    });
    assert.equal(notFoundPut.status, 404);
    const notFoundDelete = await apiRequest(`/api/tasks/${nonexistentId}`, {
      method: 'DELETE',
    });
    assert.equal(notFoundDelete.status, 404);
  });

  it('supports search, status filter, priority filter, combined filters, and dashboard stats', async () => {
    await Task.insertMany([
      {
        title: 'Fix auth token refresh bug',
        status: 'To Do',
        priority: 'High',
        dueDate: new Date('2026-12-22'),
      },
      {
        title: 'Design auth settings panel',
        status: 'In Progress',
        priority: 'Medium',
        dueDate: new Date('2026-12-25'),
      },
      {
        title: 'Write API smoke tests',
        status: 'Completed',
        priority: 'High',
        dueDate: new Date('2026-12-20'),
      },
      {
        title: 'Update footer copyright year',
        status: 'To Do',
        priority: 'Low',
      },
    ]);

    const searchRes = await apiRequest('/api/tasks?search=auth');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 2);

    // Special regex characters must be escaped safely
    const regexRes = await apiRequest('/api/tasks?search=(.*)');
    assert.equal(regexRes.status, 200);
    assert.equal(regexRes.body.count, 0);

    const statusRes = await apiRequest('/api/tasks?status=To%20Do');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.count, 2);

    const priorityRes = await apiRequest('/api/tasks?priority=High');
    assert.equal(priorityRes.status, 200);
    assert.equal(priorityRes.body.count, 2);

    const combinedRes = await apiRequest('/api/tasks?search=auth&status=To%20Do&priority=High');
    assert.equal(combinedRes.status, 200);
    assert.equal(combinedRes.body.count, 1);
    assert.equal(combinedRes.body.data[0].title, 'Fix auth token refresh bug');

    const badFilter = await apiRequest('/api/tasks?status=InvalidStatus');
    assert.equal(badFilter.status, 400);

    const statsRes = await apiRequest('/api/dashboard/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.totalTasks, 4);
    assert.equal(statsRes.body.data.pendingTasks, 2);
    assert.equal(statsRes.body.data.inProgressTasks, 1);
    assert.equal(statsRes.body.data.completedTasks, 1);
    assert.equal(statsRes.body.data.highPriorityTasks, 2);
    assert.equal(statsRes.body.data.recentTasks.length, 4);
    assert.equal(typeof statsRes.body.data.overdueTasks, 'number');
    assert.equal(typeof statsRes.body.data.dueTodayTasks, 'number');
    assert.ok(Array.isArray(statsRes.body.data.plannedTasks));

    // Create an explicitly overdue task and verify ?overdue=true filter + overdueTasks stat
    await Task.create({
      title: 'Overdue security patch',
      status: 'To Do',
      priority: 'High',
      dueDate: new Date('2020-01-10T00:00:00.000Z'),
    });
    const overdueRes = await apiRequest('/api/tasks?overdue=true');
    assert.equal(overdueRes.status, 200);
    assert.equal(overdueRes.body.count, 1);
    assert.equal(overdueRes.body.data[0].title, 'Overdue security patch');

    const statsAfterOverdue = await apiRequest('/api/dashboard/stats');
    assert.equal(statsAfterOverdue.body.data.overdueTasks, 1);
  });

  it('returns HTTP 404 for unknown routes', async () => {
    const res = await apiRequest('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('returns HTTP 503 cleanly when database connection is lost', async () => {
    await disconnectDB();

    const health = await apiRequest('/api/health');
    assert.equal(health.status, 503);
    assert.equal(health.body.success, false);
    assert.equal(health.body.database, 'disconnected');

    const tasks = await apiRequest('/api/tasks');
    assert.equal(tasks.status, 503);
    assert.equal(tasks.body.success, false);

    const stats = await apiRequest('/api/dashboard/stats');
    assert.equal(stats.status, 503);
    assert.equal(stats.body.success, false);
  });
});
