import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const getAllUsers = async () => {
  const query = `
    SELECT id, username, email, role, avatar_url, created_at, update_at
    FROM users
    ORDER BY id ASC
  `;
  const { rows } = await pool.query(query);
  return rows;
};

export const getUserById = async (id) => {
  const query = `
    SELECT id, username, email, role, avatar_url, created_at, update_at
    FROM users
    WHERE id = $1
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

export const updateUser = async (id, { username, email, password }) => {
  let hashed = null;
  if (password) hashed = await bcrypt.hash(password, 10);

  const query = `
    UPDATE users
    SET username = COALESCE($1, username),
        email = COALESCE($2, email),
        password = COALESCE($3, password),
        update_at = NOW()
    WHERE id = $4
    RETURNING id, username, email, role, avatar_url, created_at, update_at
  `;
  const { rows } = await pool.query(query, [username || null, email || null, hashed || null, id]);
  return rows[0];
};

export const deleteUser = async (id) => {
  await pool.query('DELETE FROM users WHERE id = $1', [id]);
  return true;
};

export const uploadAvatar = async (id, url) => {
  const query = `
    UPDATE users
    SET avatar_url = $1,
        update_at = NOW()
    WHERE id = $2
    RETURNING id, username, email, avatar_url, update_at
  `;
  const { rows } = await pool.query(query, [url, id]);
  return rows[0];
};
