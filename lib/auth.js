// lib/auth.js
// Simple admin auth. Password comes from the ADMIN_PASSWORD environment
// variable (see .env.example) — never hard-code it in source.

const crypto = require('crypto');

const ADMIN_COOKIE = 'os_admin';
const sessions = new Set(); // in-memory: fine for a single-process admin panel

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || 'changeme123';
}

function login(password) {
  if (password !== getAdminPassword()) return null;
  const token = crypto.randomUUID();
  sessions.add(token);
  return token;
}

function logout(token) {
  sessions.delete(token);
}

function isAuthed(req) {
  const cookies = require('./session').parseCookies(req);
  const token = cookies[ADMIN_COOKIE];
  return !!token && sessions.has(token);
}

module.exports = { ADMIN_COOKIE, getAdminPassword, login, logout, isAuthed };
