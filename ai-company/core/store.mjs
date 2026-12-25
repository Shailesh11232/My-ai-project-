// Where the company's memory lives. sqlStore works with Cloudflare D1 and with node:sqlite (server/local.mjs).
export const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, status TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 1, doc TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, task INTEGER, agent TEXT, type TEXT NOT NULL, text TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS log_task ON log (task)',
  'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
  // the audit log can only grow: the database itself refuses edits and deletes
  "CREATE TRIGGER IF NOT EXISTS log_no_edit BEFORE UPDATE ON log BEGIN SELECT RAISE(ABORT, 'audit log is append-only'); END",
  "CREATE TRIGGER IF NOT EXISTS log_no_delete BEFORE DELETE ON log BEGIN SELECT RAISE(ABORT, 'audit log is append-only'); END",
];

export function sqlStore(db) {
  const q = (sql, ...a) => db.prepare(sql).bind(...a), row = r => r && { ...JSON.parse(r.doc), id: r.id, status: r.status, v: r.v };
  return {
    async init() { for (const s of SCHEMA) await db.prepare(s).run(); },
    async addTask({ status, ...doc }) { return Number((await q('INSERT INTO tasks (status, doc) VALUES (?, ?)', status, JSON.stringify(doc)).run()).meta.last_row_id); },
    async getTask(id) { return row(await q('SELECT * FROM tasks WHERE id = ?', id).first()) || null; },
    async listTasks(limit = 200) { return (await q('SELECT * FROM tasks ORDER BY id DESC LIMIT ?', limit).all()).results.map(row); },
    /** Change a task only if nobody else changed it since `task` was read. */
    async patchTask(task, patch) {
      const { id, v, status, ...doc } = { ...task, ...patch };
      return (await q('UPDATE tasks SET status = ?, doc = ?, v = v + 1 WHERE id = ? AND v = ?', status, JSON.stringify(doc), task.id, task.v).run()).meta.changes === 1;
    },
    async addLog({ at, task = null, agent = null, type, text }) { await q('INSERT INTO log (at, task, agent, type, text) VALUES (?, ?, ?, ?, ?)', at, task, agent, type, text).run(); },
    async listLog({ task, limit = 100, before = 1e15 } = {}) {
      const r = task ? q('SELECT * FROM log WHERE task = ? AND id < ? ORDER BY id DESC LIMIT ?', task, before, limit) : q('SELECT * FROM log WHERE id < ? ORDER BY id DESC LIMIT ?', before, limit);
      return (await r.all()).results.map(x => ({ ...x }));
    },
    async get(key, or = null) { const r = await q('SELECT value FROM kv WHERE key = ?', key).first(); return r ? JSON.parse(r.value) : or; },
    async set(key, value) { await q('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value)).run(); },
    /** Take a lock that expires by itself. */
    async lock(key, now, ms) {
      await q("INSERT INTO kv (key, value) VALUES (?, '0') ON CONFLICT (key) DO NOTHING", key).run();
      return (await q('UPDATE kv SET value = ? WHERE key = ? AND CAST(value AS INTEGER) <= ?', String(now + ms), key, now).run()).meta.changes === 1;
    },
  };
}

/** Same thing in memory: for the demo and quick tests. */
export function memoryStore() {
  const tasks = [], log = [], kv = new Map(), copy = x => structuredClone(x);
  return {
    async init() {},
    async addTask(t) { tasks.push(copy({ ...t, id: tasks.length + 1, v: 1 })); return tasks.length; },
    async getTask(id) { return copy(tasks[id - 1] || null); },
    async listTasks(limit = 200) { return copy(tasks.slice(-limit).reverse()); },
    async patchTask(task, patch) { const t = tasks[task.id - 1]; if (!t || t.v !== task.v) return false; tasks[task.id - 1] = copy({ ...task, ...patch, id: t.id, v: t.v + 1 }); return true; },
    async addLog({ at, task = null, agent = null, type, text }) { log.push({ id: log.length + 1, at, task, agent, type, text }); },
    async listLog({ task, limit = 100, before = 1e15 } = {}) { return log.filter(l => l.id < before && (!task || l.task === task)).slice(-limit).reverse(); },
    async get(key, or = null) { return kv.has(key) ? copy(kv.get(key)) : or; },
    async set(key, value) { kv.set(key, copy(value)); },
    async lock(key, now, ms) { if ((kv.get(key) || 0) > now) return false; kv.set(key, now + ms); return true; },
  };
}
