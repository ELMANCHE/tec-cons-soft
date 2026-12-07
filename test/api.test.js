import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough';

let baseUrl;
let httpServer;
let TaskRepository;
let UserRepository;
const tasks = [];
const usersByUsername = new Map();
const usersById = new Map();
let nextTaskId = 1;
let nextUserId = 1;

const request = (path, { token, ...options } = {}) => {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(`${baseUrl}${path}`, { ...options, headers });
};

before(async () => {
  const [{ httpServer: server }, taskRepository, userRepository] = await Promise.all([
    import('../src/app.js'),
    import('../src/data/repositories/TaskRepository.js'),
    import('../src/data/repositories/UserRepository.js')
  ]);
  httpServer = server;
  TaskRepository = taskRepository.TaskRepository;
  UserRepository = userRepository.UserRepository;

  TaskRepository.getAllTasks = async () => [...tasks];
  TaskRepository.getTaskById = async (id) =>
    tasks.find((task) => String(task.id) === String(id)) || null;
  TaskRepository.createTask = async (title, description = '') => {
    const task = {
      id: nextTaskId++,
      title,
      description,
      completed: false,
      created_at: new Date().toISOString()
    };
    tasks.push(task);
    return task;
  };
  TaskRepository.updateTask = async (id, title, description, completed) => {
    const task = tasks.find((item) => String(item.id) === String(id));
    if (!task) return null;
    Object.assign(task, { title, description, completed });
    return task;
  };
  TaskRepository.toggleTaskCompletion = async (id) => {
    const task = tasks.find((item) => String(item.id) === String(id));
    if (!task) return null;
    task.completed = !task.completed;
    return task;
  };
  TaskRepository.deleteTask = async (id) => {
    const index = tasks.findIndex((task) => String(task.id) === String(id));
    if (index < 0) return false;
    tasks.splice(index, 1);
    return true;
  };

  UserRepository.findByUsername = async (username) => usersByUsername.get(username) || null;
  UserRepository.findByEmail = async (email) =>
    [...usersByUsername.values()].find((user) => user.email === email) || null;
  UserRepository.findById = async (id) => usersById.get(Number(id)) || null;
  UserRepository.create = async (username, email, passwordHash) => {
    const user = {
      id: nextUserId++,
      username,
      email,
      passwordHash,
      toSafeJSON() {
        return { id: this.id, username: this.username, email: this.email };
      }
    };
    usersByUsername.set(username, user);
    usersById.set(user.id, user);
    return user;
  };

  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(0, () => {
      httpServer.off('error', reject);
      baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  if (httpServer?.listening) {
    await new Promise((resolve, reject) => {
      httpServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('REST: registra, autentica y permite operaciones CRUD protegidas', async () => {
  const registerResponse = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username: 'test-user',
      email: 'test-user@example.com',
      password: 'secure-password'
    })
  });
  assert.equal(registerResponse.status, 201);

  const loginResponse = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'test-user', password: 'secure-password' })
  });
  assert.equal(loginResponse.status, 200);
  const { data: loginData } = await loginResponse.json();
  const token = loginData.token;

  const meResponse = await request('/api/auth/me', { token });
  assert.equal(meResponse.status, 200);
  assert.equal((await meResponse.json()).data.username, 'test-user');

  const createResponse = await request('/api/tasks', {
    method: 'POST',
    token,
    body: JSON.stringify({ title: 'Prueba automatizada', description: 'REST' })
  });
  assert.equal(createResponse.status, 201);
  const createdTask = (await createResponse.json()).data;
  assert.equal(createdTask.title, 'Prueba automatizada');

  const listResponse = await request('/api/tasks', { token });
  assert.equal(listResponse.status, 200);
  assert.ok((await listResponse.json()).data.some((task) => task.id === createdTask.id));

  const toggleResponse = await request(`/api/tasks/${createdTask.id}/toggle`, {
    method: 'PATCH',
    token
  });
  assert.equal(toggleResponse.status, 200);
  assert.equal((await toggleResponse.json()).data.completed, true);

  const updateResponse = await request(`/api/tasks/${createdTask.id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify({
      title: 'Tarea actualizada',
      description: 'Editada',
      completed: false
    })
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).data.title, 'Tarea actualizada');

  const deleteResponse = await request(`/api/tasks/${createdTask.id}`, {
    method: 'DELETE',
    token
  });
  assert.equal(deleteResponse.status, 200);

  const missingTaskResponse = await request(`/api/tasks/${createdTask.id}`, { token });
  assert.equal(missingTaskResponse.status, 404);
});

test('REST: rechaza credenciales inválidas y peticiones sin JWT', async () => {
  const protectedResponse = await request('/api/tasks');
  assert.equal(protectedResponse.status, 401);

  const invalidTokenResponse = await request('/api/tasks', { token: 'token-invalido' });
  assert.equal(invalidTokenResponse.status, 401);

  const invalidLoginResponse = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'test-user', password: 'incorrecta' })
  });
  assert.equal(invalidLoginResponse.status, 401);
});

test('REST: devuelve 400 cuando se intenta crear una tarea sin título', async () => {
  const loginResponse = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'test-user', password: 'secure-password' })
  });
  const { data: { token } } = await loginResponse.json();

  const response = await request('/api/tasks', {
    method: 'POST',
    token,
    body: JSON.stringify({ title: '' })
  });
  assert.equal(response.status, 400);
});

test('sirve el archivo del Web Worker desde el servidor', async () => {
  const response = await request('/tasks.worker.js');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /self\.onmessage/);
});
