import crypto from 'node:crypto';

const SESSION_COOKIE = 'hackos_sid';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 days
const HMAC_SECRET = process.env.HACKOS_SECRET || 'hackos-v4-local-dev-secret-change-in-prod';

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(plainPassword, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashSessionToken(rawToken) {
  return crypto.createHmac('sha256', HMAC_SECRET).update(rawToken).digest('hex');
}

export function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try { map[k] = decodeURIComponent(v); } catch { map[k] = v; }
  }
  return map;
}

export function serializeSessionCookie(rawToken, clear = false) {
  const sec = process.env.COOKIE_SECURE === 'true' ? '; Secure' : '';
  if (clear) {
    return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax${sec}; Max-Age=0`;
  }
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  return `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; SameSite=Lax${sec}; Max-Age=${maxAge}`;
}

export function createSession(db, userId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, impersonated_user_id, expires_at) VALUES (?, ?, NULL, ?)'
  ).run(tokenHash, userId, expiresAt);
  return { rawToken, tokenHash, expiresAt };
}

export function destroySession(db, rawToken) {
  if (!rawToken) return;
  const tokenHash = hashSessionToken(rawToken);
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
}

export function sanitizeUser(row) {
  if (!row) return null;
  const parts = row.name.trim().split(/\s+/);
  const initials = parts.length > 1
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : row.name.slice(0, 2).toUpperCase();
  return {
    id: row.id,
    name: row.name,
    loginId: row.login_id,
    roleKey: row.role_key,
    roleLabel: row.role_label,
    groupLabel: row.group_label,
    roomCode: row.room_code,
    zoneLabel: row.zone_label,
    teamId: row.team_id,
    scope: row.scope_text,
    active: Boolean(row.active),
    lastLoginAt: row.last_login_at || null,
    activated: Boolean(row.last_login_at),
    mustChangePassword: Boolean(row.must_change_password),
    initials
  };
}

export function getAuthContext(db, req) {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken) {
    return { authenticated: false, tokenHash: null, realUser: null, effectiveUser: null, impersonating: false, allowImpersonateWrite: false };
  }
  const tokenHash = hashSessionToken(rawToken);
  const sess = db.prepare('SELECT * FROM sessions WHERE token_hash = ?').get(tokenHash);
  if (!sess) {
    return { authenticated: false, tokenHash: null, realUser: null, effectiveUser: null, impersonating: false, allowImpersonateWrite: false };
  }
  if (new Date(sess.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return { authenticated: false, tokenHash: null, realUser: null, effectiveUser: null, impersonating: false, allowImpersonateWrite: false };
  }
  const realRow = db.prepare('SELECT * FROM users WHERE id = ? AND active = 1').get(sess.user_id);
  if (!realRow) {
    return { authenticated: false, tokenHash: null, realUser: null, effectiveUser: null, impersonating: false, allowImpersonateWrite: false };
  }
  let effectiveRow = realRow;
  let impersonating = false;
  if (sess.impersonated_user_id && realRow.role_key === 'admin') {
    const targetRow = db.prepare('SELECT * FROM users WHERE id = ?').get(sess.impersonated_user_id);
    if (targetRow) {
      effectiveRow = targetRow;
      impersonating = true;
    }
  }
  return {
    authenticated: true,
    rawToken,
    tokenHash,
    realUser: sanitizeUser(realRow),
    effectiveUser: sanitizeUser(effectiveRow),
    impersonating,
    allowImpersonateWrite: Boolean(sess.allow_impersonate_write)
  };
}

export function isStaffRole(roleKey) {
  return roleKey === 'admin' || roleKey === 'room-lead' || roleKey === 'judge';
}
