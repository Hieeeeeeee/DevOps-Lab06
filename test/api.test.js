'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('../server');

test('Danh sách, tìm, tạo, trùng, sửa và xóa sinh viên qua HTTP', async context => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const student = { id: 'SV004', name: 'Pham Thi D', age: 20, grade: 'K21' };
  async function request(path, status, method = 'GET', body) {
    const response = await fetch(base + path, {
      method,
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    assert.equal(response.status, status);
    return response.json();
  }

  assert.equal((await request('/api/students', 200)).total, 3);
  await request('/api/students/SV999', 404);
  await request('/api/students', 400, 'POST', { id: 'SV004' });
  assert.deepEqual((await request('/api/students', 201, 'POST', student)).data, student);
  await request('/api/students', 409, 'POST', student);
  assert.equal((await request('/api/search?q=pham', 200)).total, 1);
  const updated = await request('/api/students/SV004', 200, 'PUT', { ...student, id: 'SV009', name: 'Pham Thi E' });
  assert.equal(updated.data.id, student.id);
  assert.equal(updated.data.name, 'Pham Thi E');
  await request('/api/students/SV004', 200, 'DELETE');
  await request('/api/students/SV004', 404);
});
