const audiences = ['Only me', 'Friends only', 'Everyone'];
const requestOptions = ['Everyone', 'Friends of friends', 'Nobody'];

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function init(db) {
  const firstRun = !db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='friends'").get();
  db.exec(`
    CREATE TABLE IF NOT EXISTS friends (
      a INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      b INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (a,b), CHECK (a <> b)
    );
    CREATE TABLE IF NOT EXISTS friend_requests (
      sender INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (sender,recipient), CHECK (sender <> recipient)
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY,
      userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS notifications_by_user ON notifications(userId,id);
  `);
  if (firstRun) {
    for (const id of [2, 3, 4]) connect(db, 1, id);
  }
}

function connect(db, a, b) {
  db.prepare('INSERT INTO friends (a,b) VALUES (?,?), (?,?)').run(a, b, b, a);
}

function settings(row) {
  return {
    history: 'Friends only', plans: 'Only me', requests: 'Everyone', shared: [],
    ...JSON.parse(row.privacy)
  };
}

function findUser(db, name) {
  if (typeof name !== 'string' || !name.trim()) fail(400, 'Enter a name.');
  const person = db.prepare('SELECT id,name,privacy FROM users WHERE name = ? COLLATE NOCASE').get(name.trim());
  if (!person) fail(404, 'No member found with that name.');
  return person;
}

function friends(db, a, b) {
  return !!db.prepare('SELECT 1 FROM friends WHERE a=? AND b=?').get(a, b);
}

function sendRequest(db, user, other) {
  if (user.id === other.id) fail(400, 'You cannot send yourself a friend request.');
  if (friends(db, user.id, other.id)) fail(409, 'You are already friends.');
  const pending = db.prepare(`SELECT sender FROM friend_requests
    WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)`)
    .get(user.id, other.id, other.id, user.id);
  if (pending) fail(409, pending.sender === user.id ? 'Request already sent.' : 'You have a request from this member.');

  const { requests } = settings(other);
  if (requests === 'Nobody') fail(403, 'This member is not accepting friend requests.');
  if (requests === 'Friends of friends') {
    const mutual = db.prepare('SELECT 1 FROM friends x JOIN friends y ON x.b=y.b WHERE x.a=? AND y.a=?')
      .get(user.id, other.id);
    if (!mutual) fail(403, 'This member only accepts requests from friends of friends.');
  }
  db.prepare('INSERT INTO friend_requests (sender,recipient) VALUES (?,?)').run(user.id, other.id);
  db.prepare('INSERT INTO notifications (userId,message) VALUES (?,?)')
    .run(other.id, `${user.name} sent you a friend request.`);
}

function reply(db, user, other, accept) {
  if (typeof accept !== 'boolean') fail(400, 'Choose accept or decline.');
  const result = db.prepare('DELETE FROM friend_requests WHERE sender=? AND recipient=?').run(other.id, user.id);
  if (!result.changes) fail(404, 'No pending request from this member.');
  if (accept) connect(db, user.id, other.id);
  db.prepare('INSERT INTO notifications (userId,message) VALUES (?,?)')
    .run(other.id, `${user.name} ${accept ? 'accepted' : 'declined'} your friend request.`);
}

function currentPlans(db, id) {
  const rows = db.prepare(`SELECT a.id FROM activities a JOIN activity_members m ON m.activityId=a.id
    WHERE m.userId=? AND m.pending=0 AND a.completed=0`).all(id);
  return new Set(rows.map(row => row.id));
}

function savePrivacy(db, user, { history, plans, requests, shared }) {
  if (!audiences.includes(history) || !audiences.includes(plans) ||
      !requestOptions.includes(requests) || !Array.isArray(shared)) {
    fail(400, 'Choose valid privacy settings.');
  }
  if (shared.length) {
    const allowed = currentPlans(db, user.id);
    if (shared.some(id => !allowed.has(id))) fail(400, 'Only your confirmed ongoing plans can be shared.');
  }
  const privacy = { history, plans, requests, shared: [...new Set(shared)] };
  db.prepare('UPDATE users SET privacy=? WHERE id=?').run(JSON.stringify(privacy), user.id);
}

function handle(db, user, action, body) {
  const b = body ?? {};
  switch (action) {
    case 'friendRequest': return sendRequest(db, user, findUser(db, b.name));
    case 'friendReply': return reply(db, user, findUser(db, b.name), b.accept);
    case 'privacy': return savePrivacy(db, user, b);
    case 'clearNotifications':
      db.prepare('DELETE FROM notifications WHERE userId=?').run(user.id);
      return;
    default: fail(400, 'Unknown social action.');
  }
}

function snapshot(db, user) {
  const names = sql => db.prepare(sql).all(user.id).map(row => row.name);
  const privacy = settings(db.prepare('SELECT privacy FROM users WHERE id=?').get(user.id));
  if (privacy.shared.length) {
    const allowed = currentPlans(db, user.id);
    privacy.shared = privacy.shared.filter(id => allowed.has(id));
  }
  return {
    friends: names('SELECT name FROM users JOIN friends ON id=b WHERE a=? ORDER BY id'),
    incoming: names('SELECT name FROM users JOIN friend_requests ON id=sender WHERE recipient=? ORDER BY name'),
    outgoing: names('SELECT name FROM users JOIN friend_requests ON id=recipient WHERE sender=? ORDER BY name'),
    privacy,
    notifications: db.prepare('SELECT message FROM notifications WHERE userId=? ORDER BY id DESC')
      .all(user.id).map(row => row.message),
    leaders: db.prepare('SELECT name,score FROM users ORDER BY score DESC,id LIMIT 10').all()
  };
}

function visibility(db, user, friendName) {
  const other = findUser(db, friendName);
  if (!friends(db, user.id, other.id)) fail(403, 'You must be friends to view this profile.');
  const privacy = settings(other);
  return {
    history: privacy.history !== 'Only me',
    shared: privacy.plans === 'Only me' ? [] : privacy.shared
  };
}

module.exports = { init, handle, snapshot, visibility };
