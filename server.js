'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const accounts = require('./accounts');
const social = require('./social');
const activities = require('./activities');

function transaction(db, run) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = run();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function database(filename) {
  if (filename !== ':memory:') fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL');
  transaction(db, () => {
    accounts.init(db);
    social.init(db);
    activities.init(db);
  });
  return db;
}

function state(db, user) {
  if (!user) return { user: null };
  const socialState = social.snapshot(db, user);
  const events = activities.snapshot(db, user);
  const plans = events.filter(e => !e.completed);
  const active = new Set(plans.filter(e => e.mine).map(e => e.id));
  socialState.privacy.shared = socialState.privacy.shared.filter(id => active.has(id));
  const history = db.prepare(`SELECT a.title,a.type,a.date FROM activities a
    JOIN activity_members m ON m.activityId=a.id
    WHERE m.userId=? AND m.pending=0 AND a.completed=1
    ORDER BY a.completedAt DESC,a.id DESC LIMIT 10`);
  const membership = db.prepare('SELECT 1 FROM activity_members WHERE userId=? AND activityId=? AND pending=0');
  const getFriend = db.prepare('SELECT id,name,score FROM users WHERE name=?');
  const profiles = socialState.friends.map(name => {
    const f = getFriend.get(name);
    const allowed = social.visibility(db, user, name);
    return { name, score: f.score, history: allowed.history ? history.all(f.id) : null,
      shared: plans.filter(e => allowed.shared.includes(e.id) && membership.get(f.id,e.id)).map(e => e.id) };
  });
  return { ...socialState, profiles, events: plans, history: history.all(user.id),
    user: { name: user.name, score: user.score, demo: user.id === 1 } };
}

function fail(status, message) {
  throw Object.assign(new Error(message), {status});
}

async function readBody(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') fail(415, 'Expected JSON.');
  const chunks = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > 32768) fail(413, 'Form too large.');
    chunks.push(part);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks)); } catch { fail(400, 'Invalid JSON.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, 'Invalid form.');
  return data;
}

async function api(db, req, res, action) {
  if (req.method === 'GET' && action === 'state') return state(db, accounts.current(db, req));
  if (req.method !== 'POST') fail(405, 'POST required.');
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) fail(403,'Invalid origin.');
  const body = await readBody(req);
  const user = accounts.current(db, req);
  if (['register','login','demo','logout','password'].includes(action)) {
    if (action === 'password' && !user) fail(401,'Please log in.');
    return state(db, await accounts.handle(db,req,res,action,body,user));
  }
  if (!user) fail(401, 'Please log in.');
  return transaction(db, () => {
    let result;
    if (['create','edit','delete','join','leave','decide','complete'].includes(action)) {
      result = activities.handle(db,user,action,body);
    } else if (['friendRequest','friendReply','privacy','clearNotifications'].includes(action)) {
      social.handle(db,user,action,body);
    } else fail(404,'Unknown action.');
    return { ...state(db, accounts.current(db,req)), result };
  });
}

function createServer(db) {
  const dist = path.join(__dirname,'client','dist');
  const types = {'.js':'text/javascript','.css':'text/css','.png':'image/png'};
  const assets = new Map();
  for (const file of ['preview.js','pairify.png', ...fs.readdirSync(path.join(dist,'assets')).map(f=>'assets/'+f)]) {
    const type = types[path.extname(file)];
    if (type) assets.set('/'+file, [type, fs.readFileSync(path.join(dist,file))]);
  }
  assets.set('/live.js',['text/javascript',fs.readFileSync(path.join(__dirname,'live.js'))]);
  const html = fs.readFileSync(path.join(dist,'index.html'),'utf8')
    .replace('Pairify · Preview','Pairify')
    .replace('<script src="/preview.js"></script>', '$&<script src="/live.js"></script>');
  if (!html.includes('/live.js')) throw new Error('Missing Pairify client scripts. Rebuild client.');
  for (const url of ['/','/index.html']) assets.set(url,['text/html',html]);
  return http.createServer(async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    try {
      if (!['localhost','127.0.0.1'].some(h=>req.headers.host===h+':'+req.socket.localPort)) fail(403,'Local connections only.');
      const url = req.url.split('?')[0];
      if (url.startsWith('/api/')) {
        const output = await api(db,req,res,url.slice(5));
        res.end(JSON.stringify(output));
      } else {
        const asset = assets.get(url);
        if (!asset || !['GET','HEAD'].includes(req.method)) fail(404,'Not found.');
        res.setHeader('Content-Type',asset[0]);
        res.end(req.method==='GET'?asset[1]:undefined);
      }
    } catch (err) {
      const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
      if (status === 500) console.error(err);
      res.writeHead(status).end(JSON.stringify({error:status===500?'Could not finish this request.':err.message}));
    }
  });
}

module.exports = { database, createServer };
if (require.main === module) {
  const port = Number(process.env.PAIRIFY_PORT || 8765);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PAIRIFY_PORT');
  const db = database(path.join(__dirname,'data','pairify.sqlite'));
  const server = createServer(db);
  server.on('error', err => { console.error(err.message); db.close(); process.exitCode=1; });
  server.listen(port,'127.0.0.1',()=>console.log(`Pairify is running at http://127.0.0.1:${port}/`));
}
