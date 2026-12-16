'use strict';

const db = require('./db');
const { ROLE_LABELS, VALID_ROLES, hashPassword } = require('./auth');

const LOGIN_PATTERN = /^[A-Za-z0-9_.@-]{2,64}$/;
const MIN_PASSWORD_LENGTH = 6;

function mapUserRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    login: row.login,
    displayName: row.display_name,
    role: row.role,
    roleLabel: ROLE_LABELS[row.role] || row.role,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function normalizeLogin(login) {
  const value = String(login === undefined || login === null ? '' : login).trim();
  if (!value) throw new Error('Логин не может быть пустым');
  if (!LOGIN_PATTERN.test(value)) {
    throw new Error(
      'Логин должен содержать от 2 до 64 символов: латиница, цифры, точка, дефис, символ @ или _'
    );
  }
  return value;
}

function normalizeRole(role) {
  const value = String(role === undefined || role === null ? '' : role).trim();
  if (!VALID_ROLES.includes(value)) throw new Error('Недопустимая роль пользователя');
  return value;
}

function validatePassword(password) {
  const value = String(password === undefined || password === null ? '' : password);
  if (value.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`);
  }
  return value;
}

async function listUsers() {
  const result = await db.query('SELECT * FROM users ORDER BY id');
  return result.rows.map(mapUserRow);
}

async function getUser(id) {
  const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows.length ? mapUserRow(result.rows[0]) : null;
}

async function createUser({ login, displayName, role, password, active } = {}) {
  const normalizedLogin = normalizeLogin(login);
  const normalizedRole = normalizeRole(role);
  const rawName = String(displayName === undefined || displayName === null ? '' : displayName).trim();
  const normalizedName = rawName || normalizedLogin;
  const passwordHash = hashPassword(validatePassword(password));
  const isActive = active === undefined || active === null ? true : Boolean(active);
  try {
    const result = await db.query(
      `INSERT INTO users (login, display_name, role, password_hash, active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [normalizedLogin, normalizedName, normalizedRole, passwordHash, isActive]
    );
    return mapUserRow(result.rows[0]);
  } catch (error) {
    if (error && error.code === '23505') {
      throw new Error('Пользователь с таким логином уже существует');
    }
    throw error;
  }
}

async function countOtherActiveAdmins(id) {
  const result = await db.query(
    `SELECT count(*)::int AS count
       FROM users
      WHERE role = 'admin' AND active = true AND id <> $1`,
    [id]
  );
  return Number(result.rows[0].count);
}

async function updateUser(id, { login, displayName, role, password, active } = {}) {
  const currentResult = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  if (!currentResult.rows.length) return null;
  const current = currentResult.rows[0];

  const fields = [];
  const params = [];
  const push = (column, value) => {
    params.push(value);
    fields.push(`${column} = $${params.length}`);
  };

  if (login !== undefined) push('login', normalizeLogin(login));
  if (displayName !== undefined) {
    const name = String(displayName === null ? '' : displayName).trim();
    push('display_name', name || (login !== undefined ? normalizeLogin(login) : current.login));
  }
  const nextRole = role !== undefined ? normalizeRole(role) : current.role;
  const nextActive = active !== undefined ? Boolean(active) : Boolean(current.active);

  if (
    current.role === 'admin' &&
    current.active &&
    (nextRole !== 'admin' || nextActive === false)
  ) {
    if ((await countOtherActiveAdmins(id)) < 1) {
      throw new Error('Нельзя отключить или разжаловать последнего администратора');
    }
  }

  if (role !== undefined) push('role', nextRole);
  if (active !== undefined) push('active', nextActive);
  if (password !== undefined && password !== null && String(password) !== '') {
    push('password_hash', hashPassword(validatePassword(password)));
  }

  if (!fields.length) return mapUserRow(current);

  fields.push('updated_at = now()');
  params.push(id);

  try {
    const result = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );
    return result.rows.length ? mapUserRow(result.rows[0]) : null;
  } catch (error) {
    if (error && error.code === '23505') {
      throw new Error('Пользователь с таким логином уже существует');
    }
    throw error;
  }
}

async function deleteUser(id) {
  const currentResult = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  if (!currentResult.rows.length) return false;
  const current = currentResult.rows[0];
  if (current.role === 'admin' && current.active) {
    if ((await countOtherActiveAdmins(id)) < 1) {
      throw new Error('Нельзя отключить или разжаловать последнего администратора');
    }
  }
  const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  return result.rows.length > 0;
}

module.exports = {
  mapUserRow,
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser
};
