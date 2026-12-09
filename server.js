'use strict';

const http = require('node:http');

function createServer() {
  const students = new Map([
    ['SV001', { id: 'SV001', name: 'Nguyen Van A', age: 20, grade: 'K20' }],
    ['SV002', { id: 'SV002', name: 'Tran Thi B', age: 21, grade: 'K20' }],
    ['SV003', { id: 'SV003', name: 'Le Van C', age: 19, grade: 'K21' }],
  ]);

  function json(response, status, body) {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });
    response.end(JSON.stringify(body));
  }

  function failure(response, status, message) {
    json(response, status, { success: false, message });
  }

  async function readBody(request) {
    if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) {
      throw Object.assign(new Error('Expected JSON'), { status: 415 });
    }
    let size = 0;
    const chunks = [];
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > 8192) {
        request.resume();
        throw Object.assign(new Error('Body too large'), { status: 413 });
      }
      chunks.push(chunk);
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      throw Object.assign(new Error('Invalid JSON'), { status: 400 });
    }
  }

  function validStudent(student) {
    return student && typeof student.id === 'string' && /^SV[0-9]{3,8}$/.test(student.id)
      && typeof student.name === 'string' && student.name.trim().length > 0 && student.name.length <= 100
      && Number.isInteger(student.age) && student.age >= 15 && student.age <= 120
      && typeof student.grade === 'string' && /^[A-Za-z0-9 -]{1,20}$/.test(student.grade);
  }

  async function handle(request, response) {
    const url = new URL(request.url, 'http://localhost');
    const pathname = url.pathname;
    if (request.method === 'GET' && pathname === '/health') {
      return json(response, 200, { status: 'UP' });
    }
    if (request.method === 'GET' && pathname === '/api/search') {
      const query = (url.searchParams.get('q') || '').trim().toLowerCase();
      const data = [...students.values()].filter(student => student.name.toLowerCase().includes(query));
      return json(response, 200, { success: true, data, total: data.length });
    }
    if (pathname === '/api/students' && request.method === 'GET') {
      return json(response, 200, { success: true, data: [...students.values()], total: students.size });
    }
    if (pathname === '/api/students' && request.method === 'POST') {
      const body = await readBody(request);
      if (!validStudent(body)) return failure(response, 400, 'Invalid or missing fields');
      if (students.has(body.id)) return failure(response, 409, 'Student already exists');
      const student = { id: body.id, name: body.name.trim(), age: body.age, grade: body.grade };
      students.set(student.id, student);
      return json(response, 201, { success: true, data: student });
    }
    const match = /^\/api\/students\/(SV[0-9]{3,8})$/.exec(pathname);
    if (!match) return failure(response, 404, 'Route not found');

    const id = match[1];
    const student = students.get(id);
    if (!student) return failure(response, 404, 'Student not found');
    if (request.method === 'GET') return json(response, 200, { success: true, data: student });
    if (request.method === 'DELETE') {
      students.delete(id);
      return json(response, 200, { success: true, message: 'Student deleted' });
    }
    if (request.method === 'PUT') {
      const body = await readBody(request);
      const updated = { id, name: body?.name, age: body?.age, grade: body?.grade };
      if (!validStudent(updated)) return failure(response, 400, 'Invalid or missing fields');
      updated.name = updated.name.trim();
      students.set(id, updated);
      return json(response, 200, { success: true, data: updated });
    }
    return failure(response, 405, 'Method not allowed');
  }

  return http.createServer((request, response) => {
    handle(request, response).catch(error => {
      const status = error.status || 500;
      if (!response.headersSent) {
        failure(response, status, status === 500 ? 'Internal server error' : error.message);
      } else {
        response.destroy();
      }
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || '3000');
  createServer().listen(port, '127.0.0.1', () => {
    process.stdout.write(`Listening on http://127.0.0.1:${port}\n`);
  });
}

module.exports = { createServer };
