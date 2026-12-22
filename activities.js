'use strict';

const levels = ['All levels', 'Beginner', 'Intermediate', 'Advanced', 'Pro'];
const audiences = ['Everyone', 'Friends only'];

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function localDate(day = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return [day.getFullYear(), pad(day.getMonth() + 1), pad(day.getDate())].join('-');
}

function init(db) {
  const firstRun = !db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='activities'").get();
  db.exec(`
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hostId INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      place TEXT NOT NULL,
      max INTEGER NOT NULL CHECK (max BETWEEN 2 AND 100),
      type INTEGER NOT NULL CHECK (type BETWEEN 0 AND 3),
      level TEXT NOT NULL,
      desc TEXT NOT NULL,
      approval INTEGER NOT NULL CHECK (approval IN (0,1)),
      audience TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0,1)),
      completedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS activity_members (
      activityId INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
      userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pending INTEGER NOT NULL DEFAULT 0 CHECK (pending IN (0,1)),
      PRIMARY KEY (activityId,userId)
    );
    CREATE INDEX IF NOT EXISTS plans_by_user ON activity_members(userId,pending);
  `);
  if (!firstRun) return;

  const now = new Date();
  const saturday = 6 - now.getDay();
  const samples = [
    ['Badminton doubles', [2,5,6], 0, '18:30', 'Kowloon Park Sports Centre', 4, 0, 'Intermediate',
      'Court 3. Bring a racket, I’ll bring the shuttles.'],
    ['Blue hour photo walk', [3,2], 1, '17:00', 'Tsim Sha Tsui Pier', 6, 1, 'Beginner',
      'Meet by the clock tower. Phone cameras welcome.', true],
    ['Dragon’s Back hike', [4,3,6,5], saturday, '09:00', 'Shau Kei Wan Station, Exit A3', 8, 2, 'Advanced',
      'We’ll catch the bus together and finish at Big Wave Bay.', false, 'Friends only'],
    ['Coffee & sketching', [6,4], saturday + 1, '14:00', 'Sheung Wan', 5, 3, 'All levels',
      'Bring a sketchbook and a favourite pen.'],
    ['Café study session', [1,2], 0, '15:00', 'Central Library', 4, 3, 'All levels',
      'Meet by the entrance.', true],
    ['Sunrise hike', [5,4,1], 2, '06:30', 'Lugard Road', 6, 2, 'Beginner', 'Meet at the sign.']
  ];
  for (const [title, [host, ...guests], days, time, place, max, type, level, desc, approval = false, audience = 'Everyone'] of samples) {
    const date = localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
    const id = create(db, host, { title, date, time, place, max, type, level, desc, approval, audience });
    for (const guest of guests) addMember(db, id, guest, false);
  }
  addMember(db, 5, 7, true);
  // These examples are already included in the seeded leaderboard totals.
  const past = ['Harbour run', 'Street photography', 'Lion Rock hike', 'Weekend sketching'];
  past.forEach((title, type) => {
    const date = localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3 - type * 4));
    const id = create(db, type+1, { title, type, date, time:'10:00', place:'Hong Kong',
      max:6, level:'All levels', desc:'', approval:false, audience:'Everyone' });
    for (const guest of [1,2,3,4]) {
      if (guest !== type+1) addMember(db,id,guest,false);
    }
    db.prepare("UPDATE activities SET completed=1, completedAt=? WHERE id=?").run(date+' 12:00:00',id);
  });
}

function addMember(db, id, userId, pending) {
  db.prepare('INSERT INTO activity_members (activityId,userId,pending) VALUES (?,?,?)')
    .run(id, userId, Number(pending));
}

function create(db, hostId, fields) {
  const { lastInsertRowid: id } = db.prepare(`INSERT INTO activities
    (hostId,title,date,time,place,max,type,level,desc,approval,audience)
    VALUES ($hostId,$title,$date,$time,$place,$max,$type,$level,$desc,$approval,$audience)`)
    .run({ ...fields, hostId, approval: Number(fields.approval) });
  addMember(db, id, hostId, false);
  return id;
}

function snapshot(db, user) {
  const rows = db.prepare(`SELECT a.*, host.name AS host, me.pending AS status,
      (SELECT count(*) FROM activity_members WHERE activityId=a.id AND pending=0) AS n
    FROM activities a JOIN users host ON host.id=a.hostId
    LEFT JOIN activity_members me ON me.activityId=a.id AND me.userId=?
    WHERE me.pending=0 OR (a.completed=0 AND
      (a.audience='Everyone' OR EXISTS (SELECT 1 FROM friends f WHERE f.a=a.hostId AND f.b=?)))
    ORDER BY a.id`).all(user.id, user.id);
  const roster = db.prepare(`SELECT m.userId,u.name,m.pending
    FROM activity_members m JOIN users u ON u.id=m.userId
    WHERE m.activityId=? AND (m.pending=0 OR ?)
    ORDER BY m.rowid`);
  return rows.map(({ status, completedAt, ...event }) => {
    const host = event.hostId === user.id;
    const members = [], requests = [];
    if (status === 0) {
      for (const person of roster.all(event.id, Number(host))) {
        if (person.pending) requests.push(person.name);
        else members.push(person.userId === user.id ? 'You' : person.name);
      }
    }
    return { ...event, host: host ? 'You' : event.host, mine: status === 0, pending: status === 1,
      approval: Boolean(event.approval), completed: Boolean(event.completed), members, requests };
  });
}

function text(value, label, limit, optional = false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.trim().length > limit || value.includes('\0')) {
    fail(400, `Enter ${label} of up to ${limit} characters.`);
  }
  return value.trim();
}

function validate(body, previous = {}) {
  const { title, date, time, place, max, type, level, desc = '', approval, audience } = {
    ...previous, approval: Boolean(previous.approval), ...body
  };
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < localDate() ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    fail(400, 'Choose a valid date from today onwards.');
  }
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fail(400, 'Choose a valid time.');
  if (!Number.isInteger(max) || max < 2 || max > 100) fail(400, 'Choose a group size from 2 to 100.');
  if (max < previous.n) fail(409, 'The limit must include all confirmed participants.');
  if (!Number.isInteger(type) || type < 0 || type > 3 || !levels.includes(level)) {
    fail(400, 'Choose an activity type and skill level.');
  }
  if (!audiences.includes(audience) || typeof approval !== 'boolean') fail(400, 'Choose valid joining options.');
  return { title: text(title, 'an activity name', 60), date, time, place: text(place, 'a location', 200),
    max, type, level, desc: text(desc, 'a description', 2000, true), approval, audience };
}

function checkJoin(db, event, userId) {
  if (event.audience === 'Friends only' &&
      !db.prepare('SELECT 1 FROM friends WHERE a=? AND b=?').get(event.hostId, userId)) {
    fail(403, 'Only friends of the host can join.');
  }
  if (event.n >= event.max) fail(409, 'This activity is full.');
}

function notify(db, userId, message) {
  db.prepare('INSERT INTO notifications (userId,message) VALUES (?,?)').run(userId, message);
}

function notifyGuests(db, event, message) {
  db.prepare(`INSERT INTO notifications (userId,message)
    SELECT userId,? FROM activity_members WHERE activityId=? AND userId<>?`)
    .run(message, event.id, event.hostId);
}

function decide(db, event, { name, accept }) {
  if (typeof name !== 'string' || typeof accept !== 'boolean') fail(400, 'Choose a request and a decision.');
  const person = db.prepare(`SELECT u.id FROM users u JOIN activity_members m ON m.userId=u.id
    WHERE m.activityId=? AND m.pending=1 AND u.name=?`).get(event.id, name);
  if (!person) fail(404, 'That request is no longer pending.');
  if (accept) {
    checkJoin(db, event, person.id);
    db.prepare('UPDATE activity_members SET pending=0 WHERE activityId=? AND userId=?').run(event.id, person.id);
  } else {
    db.prepare('DELETE FROM activity_members WHERE activityId=? AND userId=?').run(event.id, person.id);
  }
  notify(db, person.id, `Your request to join ${event.title} was ${accept ? 'accepted' : 'declined'}.`);
}

// The caller holds a write transaction across permission checks, capacity checks and updates.
function handle(db, user, action, body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Invalid activity details.');
  if (action === 'create') return { id: create(db, user.id, validate(body)) };
  const { id } = body;
  if (!Number.isSafeInteger(id) || id < 1) fail(400, 'Invalid activity ID.');
  const event = db.prepare(`SELECT a.*,
      (SELECT count(*) FROM activity_members WHERE activityId=a.id AND pending=0) AS n
    FROM activities a WHERE a.id=?`).get(id);
  if (!event) fail(404, 'Activity not found.');
  if (event.completed) fail(409, 'This activity has already been completed.');
  if (action !== 'leave' && action !== 'join' && user.id !== event.hostId) fail(403, 'Only the host can do that.');

  switch (action) {
    case 'join': {
      checkJoin(db, event, user.id);
      if (db.prepare('SELECT 1 FROM activity_members WHERE activityId=? AND userId=?').get(id, user.id)) {
        fail(409, 'You already joined or requested to join this activity.');
      }
      addMember(db, id, user.id, event.approval);
      notify(db, event.hostId, `${user.name} ${event.approval ? 'asked to join' : 'joined'} ${event.title}.`);
      break;
    }
    case 'leave': {
      if (event.hostId === user.id) fail(403, 'The host cannot leave the activity.');
      const removed = db.prepare('DELETE FROM activity_members WHERE activityId=? AND userId=? RETURNING pending')
        .get(id, user.id);
      if (!removed) fail(409, 'You have no place or request for this activity.');
      notify(db, event.hostId, `${user.name} ${removed.pending ? 'withdrew their request for' : 'left'} ${event.title}.`);
      break;
    }
    case 'decide':
      decide(db, event, body);
      break;
    case 'edit': {
      const fields = validate(body, event);
      // Close now-ineligible requests before sending out any new, private details.
      if (event.audience !== fields.audience && fields.audience === 'Friends only') {
        const closed = db.prepare(`DELETE FROM activity_members WHERE activityId=? AND pending=1
          AND userId NOT IN (SELECT b FROM friends WHERE a=?) RETURNING userId`).all(id, event.hostId);
        for (const { userId } of closed) {
          notify(db, userId, `The host changed who can join ${event.title}. Your request was closed.`);
        }
      }
      db.prepare(`UPDATE activities SET title=$title,date=$date,time=$time,place=$place,max=$max,
        type=$type,level=$level,desc=$desc,approval=$approval,audience=$audience WHERE id=$id`)
        .run({ ...fields, id, approval: Number(fields.approval) });
      notifyGuests(db, event, `${user.name} updated ${fields.title}.`);
      break;
    }
    case 'delete':
      notifyGuests(db, event, `${user.name} cancelled ${event.title}.`);
      db.prepare('DELETE FROM activities WHERE id=?').run(id);
      break;
    case 'complete':
      db.prepare('UPDATE activities SET completed=1,completedAt=CURRENT_TIMESTAMP WHERE id=?').run(id);
      db.prepare(`UPDATE users SET score=score+1 WHERE id IN (
        SELECT userId FROM activity_members WHERE activityId=? AND pending=0)`).run(id);
      notifyGuests(db, event, `${event.title} has ended.`);
      db.prepare('DELETE FROM activity_members WHERE activityId=? AND pending=1').run(id);
      break;
    default:
      fail(400, 'Unknown activity action.');
  }
  return { id };
}

module.exports = { init, snapshot, handle };
