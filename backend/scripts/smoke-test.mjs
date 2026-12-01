// API smoke test: хүлээн авах шалгуурын гол зүйлсийг шалгана.
// Ажиллуулах: backend асаалттай, seed хийсэн байхад `npm run test:smoke`
const BASE = process.env.API_URL ?? 'http://localhost:3000';
let passed = 0;
let failed = 0;

function check(name, condition, extra = '') {
  if (condition) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} ${extra}`);
  }
}

async function call(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* JSON биш */
  }
  return { status: res.status, json, text };
}

async function login(email, password) {
  const r = await call('POST', '/auth/login', { body: { email, password } });
  return { token: r.json?.accessToken, user: r.json?.user, status: r.status };
}

const suffix = Date.now();
const newEmail = `smoke${suffix}@example.com`;

console.log('1. Register');
let r = await call('POST', '/auth/register', {
  body: { name: 'Smoke', email: newEmail, password: 'Smoke1234!', confirmPassword: 'Smoke1234!' },
});
check('register 201', r.status === 201, `(got ${r.status})`);
check('role = USER', r.json?.role === 'USER');
check('passwordHash буцаахгүй', !r.text.includes('passwordHash') && !r.text.includes('password_hash'));
r = await call('POST', '/auth/register', {
  body: { name: 'Smoke', email: newEmail, password: 'Smoke1234!', confirmPassword: 'Smoke1234!' },
});
check('давхардсан email -> 409', r.status === 409, `(got ${r.status})`);
r = await call('POST', '/auth/register', {
  body: { name: 'X', email: `short${suffix}@example.com`, password: '123', confirmPassword: '123' },
});
check('богино нууц үг -> 400', r.status === 400, `(got ${r.status})`);
r = await call('POST', '/auth/register', {
  body: { name: 'X', email: `mm${suffix}@example.com`, password: 'Smoke1234!', confirmPassword: 'Other1234!' },
});
check('confirmPassword таарахгүй -> 400', r.status === 400, `(got ${r.status})`);

console.log('2. JWT');
r = await call('GET', '/tasks');
check('token-гүй -> 401', r.status === 401, `(got ${r.status})`);
r = await call('GET', '/tasks', { token: 'abc.def.ghi' });
check('хүчингүй token -> 401', r.status === 401, `(got ${r.status})`);
const bad = await login('user1@example.com', 'wrong-password');
check('буруу нууц үг -> 401', bad.status === 401, `(got ${bad.status})`);

const admin = await login('admin@example.com', 'AdminPass123!');
const user1 = await login('user1@example.com', 'UserPass123!');
const user2 = await login('user2@example.com', 'UserPass123!');
const outsider = await login(newEmail, 'Smoke1234!');
check('seed хэрэглэгчид нэвтэрнэ', !!(admin.token && user1.token && user2.token && outsider.token));
r = await call('GET', '/auth/me', { token: user1.token });
check('/auth/me', r.status === 200 && r.json?.email === 'user1@example.com');

console.log('3. Эрх (ADMIN / USER)');
r = await call('GET', '/users', { token: user1.token });
check('USER GET /users -> 403', r.status === 403, `(got ${r.status})`);
r = await call('GET', '/users', { token: admin.token });
check('ADMIN GET /users -> 200', r.status === 200 && Array.isArray(r.json));
check('/users passwordHash-гүй', !r.text.includes('passwordHash'));
r = await call('PATCH', `/users/${user2.user.id}/role`, { token: user1.token, body: { role: 'ADMIN' } });
check('USER эрх өөрчилж болохгүй -> 403', r.status === 403, `(got ${r.status})`);
r = await call('GET', '/users/assignees', { token: user1.token });
check('assignees (id, name)', r.status === 200 && r.json?.[0] && !('email' in r.json[0]));

console.log('4. Task CRUD ба эрх');
r = await call('POST', '/tasks', {
  token: user1.token,
  body: { title: `Smoke task ${suffix}`, priority: 'HIGH', assignedTo: user2.user.id },
});
check('create 201', r.status === 201, `(got ${r.status})`);
const task = r.json;
check('анхны төлөв TODO', task?.status === 'TODO');
check('createdBy = JWT хэрэглэгч', task?.createdBy === user1.user.id);
r = await call('POST', '/tasks', { token: user1.token, body: { title: 'x', assignedTo: 999999 } });
check('бүртгэлгүй хариуцагч -> 400', r.status === 400, `(got ${r.status})`);
r = await call('POST', '/tasks', { token: user1.token, body: { title: '' } });
check('нэргүй -> 400', r.status === 400, `(got ${r.status})`);
r = await call('POST', '/tasks', { token: user1.token, body: { title: 'x', createdBy: 1 } });
check('body-оос createdBy -> 400', r.status === 400, `(got ${r.status})`);

r = await call('GET', `/tasks/${task.id}`, { token: user2.token });
check('хариуцагч харна', r.status === 200);
r = await call('GET', `/tasks/${task.id}`, { token: outsider.token });
check('хамааралгүй USER харж болохгүй -> 403', r.status === 403, `(got ${r.status})`);
r = await call('PATCH', `/tasks/${task.id}`, { token: user2.token, body: { title: 'hacked' } });
check('хариуцагч засаж болохгүй -> 403', r.status === 403, `(got ${r.status})`);
r = await call('PATCH', `/tasks/${task.id}/status`, { token: user2.token, body: { status: 'IN_PROGRESS' } });
check('хариуцагч төлөв өөрчилнө', r.status === 200 && r.json?.status === 'IN_PROGRESS');
r = await call('PATCH', `/tasks/${task.id}/status`, { token: outsider.token, body: { status: 'DONE' } });
check('хамааралгүй хүн төлөв өөрчилж болохгүй -> 403', r.status === 403, `(got ${r.status})`);
r = await call('PATCH', `/tasks/${task.id}`, { token: user1.token, body: { title: 'Smoke updated' } });
check('үүсгэгч засна', r.status === 200 && r.json?.title === 'Smoke updated');
r = await call('GET', `/tasks/${task.id}`, { token: admin.token });
check('ADMIN бүгдийг харна', r.status === 200 && r.json?.title === 'Smoke updated');
r = await call('GET', '/tasks/999999', { token: admin.token });
check('байхгүй task -> 404', r.status === 404, `(got ${r.status})`);

console.log('5. Search / filter / pagination');
r = await call('GET', '/tasks?search=Smoke%20updated', { token: user1.token });
check('нэрээр хайх', r.status === 200 && r.json?.items?.some((t) => t.id === task.id));
r = await call('GET', '/tasks?status=IN_PROGRESS&priority=HIGH', { token: user1.token });
check('status + priority шүүлт', r.status === 200 && r.json.items.every((t) => t.status === 'IN_PROGRESS' && t.priority === 'HIGH'));
r = await call('GET', `/tasks?assignedTo=${user2.user.id}`, { token: admin.token });
check('хариуцагчаар шүүх', r.status === 200 && r.json.items.every((t) => t.assignedTo === user2.user.id));
r = await call('GET', '/tasks?limit=2&page=1&sortBy=dueDate&sortOrder=asc', { token: admin.token });
check('pagination limit=2', r.status === 200 && r.json.items.length <= 2 && r.json.totalPages >= 1);
r = await call('GET', '/tasks?limit=1000', { token: admin.token });
check('limit хэт том -> 400', r.status === 400, `(got ${r.status})`);

console.log('6. Dashboard');
const adminStats = (await call('GET', '/tasks/stats', { token: admin.token })).json;
const outsiderStats = (await call('GET', '/tasks/stats', { token: outsider.token })).json;
check('ADMIN нийт статистик', adminStats && adminStats.total >= 10);
check('нийт = todo + inProgress + done', adminStats.total === adminStats.todo + adminStats.inProgress + adminStats.done);
check('overdue тоологдоно', adminStats.overdue >= 1);
check('шинэ USER 0 даалгавартай', outsiderStats?.total === 0);

console.log('7. Delete');
r = await call('DELETE', `/tasks/${task.id}`, { token: user2.token });
check('хариуцагч устгаж болохгүй -> 403', r.status === 403, `(got ${r.status})`);
r = await call('DELETE', `/tasks/${task.id}`, { token: user1.token });
check('үүсгэгч устгана -> 204', r.status === 204, `(got ${r.status})`);
r = await call('GET', `/tasks/${task.id}`, { token: admin.token });
check('устсан task -> 404', r.status === 404, `(got ${r.status})`);

console.log(`\nҮр дүн: ${passed} PASS, ${failed} FAIL`);
process.exit(failed === 0 ? 0 : 1);
