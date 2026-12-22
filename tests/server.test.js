'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtempSync, rmSync, rmdirSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { database, createServer } = require('../server');

const owner = { name: 'Toni Ho', email: 'toni@example.test', phone: '12345678', password: 'test-owner' };
const guest = { name: 'Brian Lo', email: 'brian@example.test', phone: '23456789', password: 'test-guest' };
const activity = {
  title: 'Badminton practice', type: 0, level: 'Intermediate', place: 'Court 1',
  date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10), time: '18:30',
  max: 2, desc: 'Bring a racket.', approval: false, audience: 'Everyone',
};

async function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'pairify-test-'));
  const filename = join(dir, 'test.sqlite');
  let db, server, origin;

  async function start() {
    db = database(filename);
    server = createServer(db);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    origin = 'http://127.0.0.1:' + server.address().port;
  }
  async function stop() {
    if (server?.listening) {
      await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
    }
    db?.close();
    db = null;
  }
  t.after(async () => {
    await stop();
    for (const suffix of ['', '-wal', '-shm']) rmSync(filename + suffix, { force: true });
    rmdirSync(dir);
  });
  await start();

  // Each client keeps its own cookie across requests and server restarts.
  function client() {
    let cookie = '';
    return async (action = 'state', body = {}, status = 200) => {
      const read = action === 'state';
      const response = await fetch(origin + '/api/' + action, {
        method: read ? 'GET' : 'POST',
        headers: { cookie, origin, 'Content-Type': 'application/json' },
        body: read ? undefined : JSON.stringify(body),
      });
      const data = await response.json();
      assert.equal(response.status, status, action + ' returned ' + response.status + ' ' + (data.error || ''));
      if (status >= 400) assert.ok(data.error, action + ' should explain the failure');
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        assert.match(setCookie, /HttpOnly/i);
        assert.match(setCookie, /SameSite=Strict/i);
        cookie = setCookie.split(';')[0];
      }
      return data;
    };
  }
  return { client, restart: async () => { await stop(); await start(); } };
}

async function participants(t) {
  const { client, restart } = await fixture(t);
  const host = client(), member = client(), demo = client();
  await host('register', owner);
  await member('register', guest);
  await demo('demo');
  return { host, member, demo, restart };
}

function event(state, id) {
  return state.events.find(item => item.id === id);
}

test('Registration, login, password rotation, logout and restricted demo access', async t => {
  const { client } = await fixture(t);
  const first = client(), other = client();
  assert.deepEqual(await first(), { user: null });
  await first('create', activity, 401);
  await first('password', {}, 401);
  await first('register', { ...owner, name: 'yOU' }, 400);
  await first('register', { ...owner, password: 'short' }, 400);
  const account = await first('register', owner);
  assert.deepEqual(account.user, { name: owner.name, score: 0, demo: false });
  await other('register', { ...guest, name: owner.name.toUpperCase() }, 409);
  await other('register', { ...guest, email: owner.email.toUpperCase() }, 409);
  await other('login', { name: owner.email.toUpperCase(), password: owner.password });
  assert.deepEqual((await other()).user, account.user);

  const password = 'changed-password';
  await first('password', { currentPassword: 'incorrect', password }, 403);
  await first('password', { currentPassword: owner.password, password });
  assert.deepEqual((await first()).user, account.user);
  assert.deepEqual(await other(), { user: null });
  await other('login', owner, 401);
  await first('logout');
  assert.deepEqual(await first(), { user: null });
  assert.deepEqual((await first('login', { name: owner.name, password })).user, account.user);
  await other('login', { name: 'Alex Ho', password }, 401);
  const demo = await other('demo');
  assert.deepEqual(demo.user, { name: 'Alex Ho', score: 11, demo: true });
  await other('password', { currentPassword: '', password }, 403);
});

test('Only the host can edit, review requests or complete an activity', async t => {
  const { host, member, demo } = await participants(t);
  const { id } = (await host('create', { ...activity, approval: true, max: 3 })).result;
  assert.equal(event(await host(), id).n, 1);
  const title = 'Evening badminton';
  await member('edit', { id, title }, 403);
  await member('delete', { id }, 403);
  await member('complete', { id }, 403);
  assert.equal(event(await member(), id).title, activity.title);
  assert.equal(event(await host('edit', { id, title }), id).title, title);

  const request = { id, name: guest.name, accept: true };
  const pending = event(await member('join', { id }), id);
  assert.equal(pending.pending, true);
  assert.equal(pending.mine, false);
  assert.deepEqual(event(await host(), id).requests, [guest.name]);
  assert.deepEqual(event(await demo(), id).requests, []);
  await member('decide', request, 403);
  await host('decide', { ...request, accept: false });
  assert.equal(event(await member(), id).pending, false);
  await member('join', { id });
  await host('decide', request);
  assert.equal(event(await member(), id).mine, true);
  assert.equal(event(await host(), id).n, 2);
  await demo('join', { id });

  const done = await host('complete', { id });
  assert.equal(event(done, id), undefined);
  assert.equal(done.user.score, 1);
  assert.equal(done.history[0].title, title);
  await host('complete', { id }, 409);
  const attendee = await member();
  assert.equal(attendee.user.score, 1);
  assert.equal(attendee.history[0].title, title);
  assert.equal((await demo()).user.score, 11);
});

test('A full activity rejects joins until a confirmed member leaves', async t => {
  const { host, member, demo } = await participants(t);
  const { id } = (await host('create', activity)).result;
  const joined = event(await member('join', { id }), id);
  assert.equal(joined.mine, true);
  assert.equal(joined.n, 2);
  await member('join', { id }, 409);
  await demo('join', { id }, 409);
  assert.equal(event(await host(), id).n, 2);
  assert.equal(event(await member('leave', { id }), id).mine, false);
  assert.equal(event(await demo('join', { id }), id).n, 2);
  await host('delete', { id });
  assert.equal(event(await demo(), id), undefined);
});

test('Friend requests, plan and history visibility, and sessions survive a restart', async t => {
  const { host, member, demo, restart } = await participants(t);
  const { id } = (await host('create', { ...activity, audience: 'Friends only' })).result;
  const privacy = { history: 'Only me', plans: 'Only me', requests: 'Nobody', shared: [id] };
  await host('privacy', privacy);
  assert.equal(event(await member(), id), undefined);
  await member('join', { id }, 403);
  await member('friendRequest', { name: owner.name }, 403);
  await member('privacy', privacy, 400);

  privacy.requests = 'Everyone';
  await host('privacy', privacy);
  await member('friendRequest', { name: owner.name });
  await member('friendRequest', { name: owner.name }, 409);
  assert.deepEqual((await host()).incoming, [guest.name]);
  const accepted = await host('friendReply', { name: guest.name, accept: true });
  assert.deepEqual(accepted.friends, [guest.name]);
  const friend = await member();
  assert.deepEqual(friend.friends, [owner.name]);
  assert.equal(friend.profiles[0].history, null);
  assert.deepEqual(friend.profiles[0].shared, []);
  assert.equal(event(friend, id).title, activity.title);
  await member('join', { id });
  assert.equal(event(await demo(), id), undefined);

  const past = (await host('create', { ...activity, title: 'Warm-up session' })).result;
  await host('complete', { id: past.id });
  assert.equal((await member()).profiles[0].history, null);
  privacy.plans = privacy.history = 'Friends only';
  await host('privacy', privacy);
  await restart();
  const restored = await host();
  assert.equal(restored.user.name, owner.name);
  assert.equal(restored.user.score, 1);
  assert.deepEqual(restored.privacy, privacy);
  assert.equal(event(restored, id).n, 2);
  const profile = (await member()).profiles[0];
  assert.equal(profile.name, owner.name);
  assert.deepEqual(profile.shared, [id]);
  assert.equal(profile.history[0].title, 'Warm-up session');
  await host('complete', { id });
  assert.deepEqual((await member()).profiles[0].shared, []);
});
