const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');
const { closePool, query } = require('../src/config/db');

let server;
let baseUrl;
let dbAvailable = false;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

describe('CALLFIX Backend API', () => {
  before(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key';
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      await query('select 1');
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await closePool().catch(() => {});
  });

  it('GET / returns API status', async () => {
    const res = await req('/');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const me = await req('/api/auth/me');
    assert.equal(me.status, 401);

    const adminStats = await req('/api/admin/stats');
    assert.equal(adminStats.status, 401);

    const apps = await req('/api/applications');
    assert.equal(apps.status, 401);

    const cv = await req('/api/files/cv/00000000-0000-0000-0000-000000000000');
    assert.equal(cv.status, 401);
  });

  it('validates registration & login payloads without DB', async () => {
    const badReg = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'invalid', password: '123' }),
    });
    assert.equal(badReg.status, 400);

    const badLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'invalid' }),
    });
    assert.equal(badLogin.status, 400);
  });

  it('verifies full auth, RBAC, uploads, moderation, and CRUD flow against Neon', async (t) => {
    if (!dbAvailable) {
      t.skip('Neon PostgreSQL unreachable from this environment');
      return;
    }

    // 1. Health & seeded tables
    const health = await req('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.database, 'connected');

    const tablesRes = await query(
      `select tablename from pg_tables where schemaname = 'public' order by tablename`
    );
    const tableNames = tablesRes.rows.map((r) => r.tablename);
    for (const expected of [
      'candidate_applications',
      'emergency_tips',
      'files',
      'partner_teams',
      'reviews',
      'schema_migrations',
      'services',
      'training_institutions',
      'users',
    ]) {
      assert.ok(tableNames.includes(expected), `Missing table: ${expected}`);
    }

    // 2. Register regular user (role escalation attempt must be ignored)
    const userEmail = `user-${Date.now()}@callfix.test`;
    const regUser = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Test',
        lastName: 'User',
        email: userEmail,
        password: 'password123',
        role: 'admin',
      }),
    });
    assert.equal(regUser.status, 201);
    assert.equal(regUser.data.user.role, 'user');
    const userToken = regUser.data.token;
    const userId = regUser.data.user.id;

    // 3. Register admin user via ADMIN_EMAIL bootstrap
    const prevAdminEmail = process.env.ADMIN_EMAIL;
    const adminEmail = `admin-${Date.now()}@callfix.test`;
    process.env.ADMIN_EMAIL = adminEmail;
    const regAdmin = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Admin',
        lastName: 'Callfix',
        email: adminEmail,
        password: 'adminpassword123',
      }),
    });
    process.env.ADMIN_EMAIL = prevAdminEmail;
    assert.equal(regAdmin.status, 201);
    assert.equal(regAdmin.data.user.role, 'admin');
    const adminToken = regAdmin.data.token;
    const adminId = regAdmin.data.user.id;

    // 4. Profile update
    const prof = await req('/api/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ first_name: 'Updated', last_name: 'User', phone: '0555000000' }),
    });
    assert.equal(prof.status, 200);
    assert.equal(prof.data.user.first_name, 'Updated');

    // 5. Non-admin blocked from admin endpoints
    const nonAdminStats = await req('/api/admin/stats', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(nonAdminStats.status, 403);

    const adminStats = await req('/api/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminStats.status, 200);
    assert.ok(adminStats.data.users >= 2);

    // 6. Services CRUD + ownership enforcement
    const svc = await req('/api/services', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: 'Plombier Test',
        category: 'Maison',
        short_description: 'Réparation rapide',
        full_description: 'Intervention complète plomberie.',
      }),
    });
    assert.equal(svc.status, 201);

    const svcUpdate = await req(`/api/services/${svc.data.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: 'Plombier Test Updated',
        category: 'Maison',
        short_description: 'Réparation rapide',
        full_description: 'Intervention complète.',
      }),
    });
    assert.equal(svcUpdate.status, 200);

    // 7. Private CV upload + application + access control
    const cvForm = new FormData();
    cvForm.append('file', new Blob(['%PDF-1.4 test cv'], { type: 'application/pdf' }), 'cv-test.pdf');
    const cvUpload = await req('/api/files/cv', {
      method: 'POST',
      body: cvForm,
    });
    assert.equal(cvUpload.status, 201);
    const cvFileId = cvUpload.data.id;

    const appCreate = await req('/api/applications', {
      method: 'POST',
      body: JSON.stringify({
        first_name: 'Candidate',
        last_name: 'Test',
        phone: '0555112233',
        email: 'candidate@callfix.test',
        position: 'technician',
        cv_file_id: cvFileId,
        cv_filename: 'cv-test.pdf',
      }),
    });
    assert.equal(appCreate.status, 201);

    // Non-owner user cannot download private CV
    const forbiddenCv = await fetch(`${baseUrl}/api/files/cv/${cvFileId}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(forbiddenCv.status, 403);

    // Admin can download private CV and accept application
    const adminCv = await fetch(`${baseUrl}/api/files/cv/${cvFileId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminCv.status, 200);

    const acceptApp = await req(`/api/applications/${appCreate.data.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'accepted' }),
    });
    assert.equal(acceptApp.status, 200);
    assert.equal(acceptApp.data.status, 'accepted');

    // 8. Emergency Tip submission & admin moderation
    const tipCreate = await req('/api/tips', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Test Urgence',
        description: 'Description urgence test',
        time_required: '5-10 minutes',
        difficulty: 'Facile',
        steps: ['Couper le courant'],
        materials: ['Lampe'],
        warnings: ['Prudence'],
      }),
    });
    assert.equal(tipCreate.status, 201);
    assert.equal(tipCreate.data.status, 'pending');

    const tipApprove = await req(`/api/tips/${tipCreate.data.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'approved' }),
    });
    assert.equal(tipApprove.status, 200);
    assert.equal(tipApprove.data.status, 'approved');

    // 9. Cleanup test records
    await req(`/api/services/${svc.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    await req(`/api/applications/${appCreate.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await req(`/api/tips/${tipCreate.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await req(`/api/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await query('delete from users where id = $1', [adminId]);
  });
});
