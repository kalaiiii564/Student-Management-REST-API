const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { ensureDatabaseReady, closePool } = require('../src/config/db');
const { createApp } = require('../src/app');

let server;
let baseUrl;
let createdStudentId;
const uniqueEmail = `test.student.${Date.now()}@university.edu`;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

describe('Student Management REST API Integration Tests', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    await ensureDatabaseReady({ seedIfEmpty: true });

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closePool();
  });

  it('GET / serves the full-stack frontend HTML', async () => {
    const res = await request('/');
    assert.equal(res.status, 200);
    assert.match(res.text, /ScholarPulse/);
  });

  it('GET /api/health verifies live MySQL database connectivity', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.equal(res.json.database.connected, true);
    assert.equal(typeof res.json.database.latencyMs, 'number');
  });

  it('POST /api/students rejects invalid payloads with 400 and field errors', async () => {
    const res = await request('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        first_name: '',
        email: 'not-an-email',
        gpa: 4.8
      })
    });
    assert.equal(res.status, 400);
    assert.equal(res.json.success, false);
    assert.ok(Array.isArray(res.json.errors) && res.json.errors.length >= 3);
  });

  it('POST /api/students registers a new student in MySQL (201 Created)', async () => {
    const res = await request('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        first_name: 'Neha',
        last_name: 'Kulkarni',
        email: uniqueEmail,
        phone: '+91 98000 12345',
        department: 'Computer Science',
        semester: 4,
        gpa: 3.84,
        enrollment_status: 'Active',
        enrollment_date: '2025-08-15',
        address: 'Pune, India'
      })
    });
    assert.equal(res.status, 201);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data.id > 0);
    assert.match(res.json.data.student_code, /^STU-/);
    assert.equal(res.json.data.email, uniqueEmail);
    createdStudentId = res.json.data.id;
  });

  it('POST /api/students rejects duplicate email with 409 Conflict', async () => {
    const res = await request('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        first_name: 'Duplicate',
        last_name: 'User',
        email: uniqueEmail,
        department: 'Computer Science',
        enrollment_date: '2025-08-15'
      })
    });
    assert.equal(res.status, 409);
    assert.equal(res.json.success, false);
  });

  it('GET /api/students retrieves paginated and searchable student records', async () => {
    const res = await request(`/api/students?search=${encodeURIComponent(uniqueEmail)}`);
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.equal(res.json.data.length, 1);
    assert.equal(res.json.data[0].id, createdStudentId);
    assert.ok(res.json.pagination.total >= 1);
  });

  it('GET /api/students/stats returns live MySQL analytics', async () => {
    const res = await request('/api/students/stats');
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data.totalStudents >= 1);
    assert.ok(Array.isArray(res.json.data.departments));
  });

  it('GET /api/students/:id retrieves the registered student', async () => {
    const res = await request(`/api/students/${createdStudentId}`);
    assert.equal(res.status, 200);
    assert.equal(res.json.data.first_name, 'Neha');
  });

  it('GET /api/students/:id handles invalid ID (400) and missing ID (404)', async () => {
    const badRes = await request('/api/students/abc');
    assert.equal(badRes.status, 400);

    const missingRes = await request('/api/students/99999999');
    assert.equal(missingRes.status, 404);
  });

  it('PUT /api/students/:id updates full student record', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      method: 'PUT',
      body: JSON.stringify({
        first_name: 'Neha',
        last_name: 'Kulkarni-Rao',
        email: uniqueEmail,
        phone: '+91 98000 54321',
        department: 'Data Science',
        semester: 5,
        gpa: 3.92,
        enrollment_status: 'Active',
        enrollment_date: '2025-08-15',
        address: 'Bengaluru, India'
      })
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.data.department, 'Data Science');
    assert.equal(res.json.data.semester, 5);
    assert.equal(res.json.data.gpa, 3.92);
  });

  it('PATCH /api/students/:id partially updates student status', async () => {
    const res = await request(`/api/students/${createdStudentId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        enrollment_status: 'Graduated',
        semester: 8
      })
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.data.enrollment_status, 'Graduated');
    assert.equal(res.json.data.semester, 8);
  });

  it('DELETE /api/students/:id deletes the student and subsequent GET returns 404', async () => {
    const delRes = await request(`/api/students/${createdStudentId}`, {
      method: 'DELETE'
    });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.json.success, true);

    const checkRes = await request(`/api/students/${createdStudentId}`);
    assert.equal(checkRes.status, 404);
  });
});
