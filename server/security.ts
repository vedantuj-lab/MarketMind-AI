import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.js';

export type UserRole = 'super_admin' | 'agency_admin' | 'marketing_manager' | 'client';

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  organization_id: string;
  client_id: string | null;
  email_verified: number;
  two_factor_enabled: number;
  session_id: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  useSandbox?: boolean;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

// RFC 6238 TOTP (Base32 secret + 6-digit HMAC-SHA1)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecret(): string {
  const bytes = crypto.randomBytes(20);
  let bits = '';
  for (const b of bytes) bits += b.toString(2).padStart(8, '0');
  let secret = '';
  for (let i = 0; i < bits.length; i += 5) {
    const chunk = bits.slice(i, i + 5).padEnd(5, '0');
    secret += BASE32_ALPHABET[parseInt(chunk, 2)];
  }
  return secret;
}

function decodeBase32(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = '';
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx >= 0) bits += idx.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return Buffer.from(bytes);
}

export function computeTotpCode(secret: string, counterOffset = 0): string {
  const key = decodeBase32(secret);
  const counter = Math.floor(Date.now() / 1000 / 30) + counterOffset;
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secret: string, code: string): boolean {
  const clean = code.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  for (const offset of [-1, 0, 1]) {
    if (computeTotpCode(secret, offset) === clean) return true;
  }
  return false;
}

// Sliding window in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'unknown'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait before trying again.',
        retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000),
      });
    }
    return next();
  };
}

export function writeAuditLog(params: {
  organizationId?: string | null;
  userId?: string | null;
  userEmail?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  const id = `aud_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO audit_logs (id, organization_id, user_id, user_email, action, resource_type, resource_id, details_json, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    params.organizationId ?? null,
    params.userId ?? null,
    params.userEmail ?? null,
    params.action,
    params.resourceType,
    params.resourceId ?? null,
    JSON.stringify(params.details ?? {}),
    params.ipAddress ?? null,
    now
  );
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required', code: 'SESSION_REQUIRED' });
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) {
    return res.status(401).json({ error: 'Authentication required', code: 'SESSION_REQUIRED' });
  }
  const tokenHash = hashToken(rawToken);
  const row = db.prepare(`
    SELECT s.id AS session_id, s.revoked, s.expires_at,
           u.id, u.full_name, u.email, u.role, u.organization_id, u.client_id,
           u.email_verified, u.two_factor_enabled, u.status
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash) as (AuthUser & { revoked: number; expires_at: string; status: string }) | undefined;

  if (!row) {
    return res.status(401).json({ error: 'Session not found or expired', code: 'SESSION_EXPIRED' });
  }
  if (row.revoked === 1 || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(401).json({ error: 'Session has expired or been revoked', code: 'SESSION_EXPIRED' });
  }
  if (row.status !== 'active') {
    return res.status(403).json({ error: 'Account is not active', code: 'ACCOUNT_INACTIVE' });
  }

  db.prepare(`UPDATE sessions SET last_seen_at = ? WHERE id = ?`).run(new Date().toISOString(), row.session_id);

  req.user = {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    role: row.role,
    organization_id: row.organization_id,
    client_id: row.client_id,
    email_verified: row.email_verified,
    two_factor_enabled: row.two_factor_enabled,
    session_id: row.session_id,
  };

  // Explicit opt-in sandbox mode (strictly separated from real org data)
  const sandboxHeader = req.headers['x-marketmind-workspace'];
  req.useSandbox = sandboxHeader === 'sandbox';

  return next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required', code: 'SESSION_REQUIRED' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied for role "${req.user.role}". Required: ${allowedRoles.join(', ')}`,
        code: 'ACCESS_DENIED',
      });
    }
    return next();
  };
}

export function getScopeOrganizationId(req: AuthedRequest): string {
  if (req.useSandbox) {
    return 'org_sandbox_illustrative';
  }
  if (req.user?.role === 'super_admin' && typeof req.query.organizationId === 'string' && req.query.organizationId) {
    return req.query.organizationId;
  }
  return req.user!.organization_id;
}
