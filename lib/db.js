// lib/db.js
// Minimal JSON-file "database". No external dependencies.
// Each table is a JSON array stored in /data/<name>.json.
// Writes are queued per-file to avoid concurrent write corruption.

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const writeQueues = new Map();

function filePath(table) {
  return path.join(DATA_DIR, `${table}.json`);
}

function ensureFile(table, defaultValue) {
  const p = filePath(table);
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify(defaultValue, null, 2));
  }
}

function readTable(table) {
  const p = filePath(table);
  if (!fs.existsSync(p)) return [];
  const raw = fs.readFileSync(p, 'utf8').trim();
  if (!raw) return [];
  return JSON.parse(raw);
}

function writeTable(table, data) {
  // Serialize writes per table so two near-simultaneous requests
  // (e.g. two orders placed at once) never clobber each other.
  const p = filePath(table);
  const prev = writeQueues.get(table) || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(
      () =>
        new Promise((resolve, reject) => {
          fs.writeFile(p, JSON.stringify(data, null, 2), (err) => {
            if (err) reject(err);
            else resolve();
          });
        })
    );
  writeQueues.set(table, next);
  return next;
}

function insert(table, record) {
  const rows = readTable(table);
  rows.push(record);
  return writeTable(table, rows).then(() => record);
}

function update(table, id, patch) {
  const rows = readTable(table);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) return Promise.resolve(null);
  rows[idx] = Object.assign({}, rows[idx], patch);
  return writeTable(table, rows).then(() => rows[idx]);
}

function findById(table, id) {
  return readTable(table).find((r) => r.id === id) || null;
}

module.exports = { DATA_DIR, ensureFile, readTable, writeTable, insert, update, findById };
