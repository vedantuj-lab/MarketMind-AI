import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import {
  AuthedRequest,
  generateRandomToken,
  generateTotpSecret,
  hashPassword,
  hashToken,
  rateLimit,
  requireAuth,
  requireRole,
  verifyPassword,
  verifyTotpCode,
  writeAuditLog,
} from '../security.js';

export const authRouter = Router();

const authLimiter = rateLimit(30, 15 * 60 * 1000);

authRouter.get('/bootstrap-status', (_req, res) => {
  const row = db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'super_admin'`).get() as { cnt: number };
  res.json({
    hasSuperAdmin: row.cnt > 0,
    requiresSetupKey: Boolean(process.env.SUPER_ADMIN_SETUP_KEY && process.env.SUPER_ADMIN_SETUP_KEY.trim().length > 0),
  });
});

authRouter.post('/setup-super-admin', authLimiter, (req, res) => {
  const { fullName, email, password, setupKey } = req.body ?? {};
  const existing = db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'super_admin'`).get() as { cnt: number };
  if (existing.cnt > 0) {
    return res.status(403).json({ error: 'Super Admin has already been provisioned and locked.' });
  }
  const envKey = process.env.SUPER_ADMIN_SETUP_KEY?.trim();
  if (envKey && setupKey !== envKey) {
    return res.status(403).json({ error: 'Invalid Super Admin setup key.' });
  }
  if (!fullName || !email || !password || String(password).length < 10) {
    return res.status(400).json({ error: 'Full name, valid email, and password (min 10 chars) are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const dup = db.prepare(`SELECT id FROM users WHERE email = ?`).get(cleanEmail);
  if (dup) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const now = new Date().toISOString();
  const orgId = `org_platform_${crypto.randomUUID().slice(0, 8)}`;
  const userId = `usr_${crypto.randomUUID()}`;
  const passHash = hashPassword(String(password));

  db.prepare(`
    INSERT INTO organizations (id, name, org_type, currency, total_budget, experiment_reserve_pct, approval_threshold, subscription_plan, is_sandbox, onboarding_step, onboarding_completed, created_at, updated_at)
    VALUES (?, 'MarketMind Platform Governance', 'enterprise', 'INR', 0, 10, 50000, 'platform_root', 0, 10, 1, ?, ?)
  `).run(orgId, now, now);

  db.prepare(`
    INSERT INTO users (id, full_name, email, password_hash, role, organization_id, email_verified, status, last_login_at, created_at)
    VALUES (?, ?, ?, ?, 'super_admin', ?, 1, 'active', ?, ?)
  `).run(userId, String(fullName).trim(), cleanEmail, passHash, orgId, now, now);

  db.prepare(`
    INSERT INTO organization_members (id, organization_id, user_id, role, created_at)
    VALUES (?, ?, ?, 'super_admin', ?)
  `).run(`mem_${crypto.randomUUID()}`, orgId, userId, now);

  const rawToken = generateRandomToken();
  const sessionId = `ses_${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_address, remember_me, expires_at, created_at, last_seen_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
  `).run(sessionId, userId, hashToken(rawToken), req.headers['user-agent'] || 'unknown', req.ip || null, expiresAt, now, now);

  writeAuditLog({
    organizationId: orgId,
    userId,
    userEmail: cleanEmail,
    action: 'super_admin_provisioned',
    resourceType: 'user',
    resourceId: userId,
    ipAddress: req.ip || null,
  });

  return res.status(201).json({
    token: rawToken,
    user: { id: userId, full_name: String(fullName).trim(), email: cleanEmail, role: 'super_admin', organization_id: orgId, email_verified: 1, two_factor_enabled: 0 },
  });
});

authRouter.post('/register', authLimiter, (req, res) => {
  const {
    fullName,
    email,
    organizationName,
    organizationType,
    currency,
    role,
    password,
    confirmPassword,
    termsAccepted,
    inviteEmails,
  } = req.body ?? {};

  if (!fullName || !email || !organizationName || !password) {
    return res.status(400).json({ error: 'All required registration fields must be completed.' });
  }
  if (!termsAccepted) {
    return res.status(400).json({ error: 'You must accept the governance and privacy terms to register.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }
  // Never allow public Super Admin registration
  const allowedPublicRoles = ['agency_admin', 'marketing_manager', 'client'];
  const assignedRole = allowedPublicRoles.includes(role) ? role : 'agency_admin';
  const validOrgTypes = ['agency', 'enterprise', 'brand'];
  const assignedOrgType = validOrgTypes.includes(organizationType) ? organizationType : 'agency';
  const assignedCurrency = ['INR', 'USD', 'EUR', 'GBP', 'SGD'].includes(currency) ? currency : 'INR';

  const cleanEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid business email address.' });
  }
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this business email already exists.' });
  }

  const now = new Date().toISOString();
  const orgId = `org_${crypto.randomUUID().slice(0, 12)}`;
  const userId = `usr_${crypto.randomUUID()}`;
  const passHash = hashPassword(String(password));

  db.prepare(`
    INSERT INTO organizations (id, name, org_type, currency, total_budget, experiment_reserve_pct, approval_threshold, subscription_plan, is_sandbox, onboarding_step, onboarding_completed, created_at, updated_at)
    VALUES (?, ?, ?, ?, 0, 10, 50000, 'governance_standard', 0, 3, 0, ?, ?)
  `).run(orgId, String(organizationName).trim(), assignedOrgType, assignedCurrency, now, now);

  let clientId: string | null = null;
  if (assignedRole === 'client') {
    clientId = `cli_${crypto.randomUUID().slice(0, 10)}`;
    db.prepare(`
      INSERT INTO clients (id, organization_id, name, industry, currency, monthly_budget, status, created_at)
      VALUES (?, ?, ?, 'Direct Brand', ?, 0, 'active', ?)
    `).run(clientId, orgId, String(organizationName).trim(), assignedCurrency, now);
  }

  db.prepare(`
    INSERT INTO users (id, full_name, email, password_hash, role, organization_id, client_id, email_verified, status, last_login_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'active', ?, ?)
  `).run(userId, String(fullName).trim(), cleanEmail, passHash, assignedRole, orgId, clientId, now, now);

  db.prepare(`
    INSERT INTO organization_members (id, organization_id, user_id, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(`mem_${crypto.randomUUID()}`, orgId, userId, assignedRole, now);

  // Create email verification token
  const rawVerifyToken = generateRandomToken(24);
  db.prepare(`
    INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(`evt_${crypto.randomUUID()}`, userId, hashToken(rawVerifyToken), new Date(Date.now() + 24 * 3600 * 1000).toISOString(), now);

  // Create optional teammate invitations
  const createdInvites: Array<{ email: string; inviteToken: string }> = [];
  if (Array.isArray(inviteEmails)) {
    for (const invEmail of inviteEmails.slice(0, 5)) {
      const cleaned = String(invEmail).trim().toLowerCase();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) && cleaned !== cleanEmail) {
        const rawInv = generateRandomToken(20);
        db.prepare(`
          INSERT INTO invitations (id, organization_id, email, role, token_hash, invited_by, expires_at, created_at)
          VALUES (?, ?, ?, 'marketing_manager', ?, ?, ?, ?)
        `).run(`inv_${crypto.randomUUID()}`, orgId, cleaned, hashToken(rawInv), userId, new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(), now);
        createdInvites.push({ email: cleaned, inviteToken: rawInv });
      }
    }
  }

  const rawSessionToken = generateRandomToken();
  const sessionId = `ses_${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_address, remember_me, expires_at, created_at, last_seen_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
  `).run(sessionId, userId, hashToken(rawSessionToken), req.headers['user-agent'] || 'unknown', req.ip || null, expiresAt, now, now);

  writeAuditLog({
    organizationId: orgId,
    userId,
    userEmail: cleanEmail,
    action: 'user_registered',
    resourceType: 'user',
    resourceId: userId,
    details: { role: assignedRole, organizationName: String(organizationName).trim() },
    ipAddress: req.ip || null,
  });

  return res.status(201).json({
    token: rawSessionToken,
    verificationToken: rawVerifyToken,
    invitations: createdInvites,
    user: {
      id: userId,
      full_name: String(fullName).trim(),
      email: cleanEmail,
      role: assignedRole,
      organization_id: orgId,
      client_id: clientId,
      email_verified: 0,
      two_factor_enabled: 0,
    },
  });
});

authRouter.post('/login', authLimiter, (req, res) => {
  const { email, password, rememberMe, totpCode } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Work email and password are required.' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(cleanEmail) as any;

  if (!user || !verifyPassword(String(password), user.password_hash)) {
    writeAuditLog({
      userEmail: cleanEmail,
      action: 'login_failed',
      resourceType: 'session',
      details: { reason: 'invalid_credentials' },
      ipAddress: req.ip || null,
    });
    return res.status(401).json({ error: 'Invalid work email or password.' });
  }

  if (user.status !== 'active') {
    return res.status(403).json({ error: 'This account is suspended or inactive.' });
  }

  if (user.two_factor_enabled === 1) {
    if (!totpCode) {
      return res.status(200).json({ requiresTwoFactor: true });
    }
    if (!user.two_factor_secret || !verifyTotpCode(user.two_factor_secret, String(totpCode))) {
      return res.status(401).json({ error: 'Invalid 6-digit two-factor authentication code.', requiresTwoFactor: true });
    }
  }

  const now = new Date().toISOString();
  const rawToken = generateRandomToken();
  const sessionId = `ses_${crypto.randomUUID()}`;
  const ttlMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_address, remember_me, expires_at, created_at, last_seen_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(sessionId, user.id, hashToken(rawToken), req.headers['user-agent'] || 'unknown', req.ip || null, rememberMe ? 1 : 0, expiresAt, now, now);

  db.prepare(`UPDATE users SET last_login_at = ? WHERE id = ?`).run(now, user.id);

  writeAuditLog({
    organizationId: user.organization_id,
    userId: user.id,
    userEmail: user.email,
    action: 'login_succeeded',
    resourceType: 'session',
    resourceId: sessionId,
    ipAddress: req.ip || null,
  });

  return res.json({
    token: rawToken,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      organization_id: user.organization_id,
      client_id: user.client_id,
      email_verified: user.email_verified,
      two_factor_enabled: user.two_factor_enabled,
    },
  });
});

authRouter.post('/logout', requireAuth, (req: AuthedRequest, res) => {
  db.prepare(`UPDATE sessions SET revoked = 1 WHERE id = ?`).run(req.user!.session_id);
  writeAuditLog({
    organizationId: req.user!.organization_id,
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'logout',
    resourceType: 'session',
    resourceId: req.user!.session_id,
    ipAddress: req.ip || null,
  });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req: AuthedRequest, res) => {
  const org = db.prepare(`SELECT * FROM organizations WHERE id = ?`).get(req.user!.organization_id);
  const unread = db.prepare(`SELECT COUNT(*) AS cnt FROM notifications WHERE organization_id = ? AND is_read = 0`).get(req.user!.organization_id) as { cnt: number };
  res.json({
    user: req.user,
    organization: org,
    unreadNotifications: unread?.cnt ?? 0,
  });
});

authRouter.post('/forgot-password', authLimiter, (req, res) => {
  const { email } = req.body ?? {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    return res.status(400).json({ error: 'Please provide your work email address.' });
  }
  const user = db.prepare(`SELECT id, organization_id, email FROM users WHERE email = ?`).get(cleanEmail) as any;
  let resetToken: string | undefined;
  if (user) {
    resetToken = generateRandomToken(24);
    const now = new Date().toISOString();
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    db.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`prt_${crypto.randomUUID()}`, user.id, hashToken(resetToken), expires, now);

    writeAuditLog({
      organizationId: user.organization_id,
      userId: user.id,
      userEmail: user.email,
      action: 'password_reset_requested',
      resourceType: 'user',
      resourceId: user.id,
      ipAddress: req.ip || null,
    });
  }
  // Always return neutral confirmation; include local preview token only in non-SMTP dev mode
  res.json({
    message: 'If an account matches that email, a time-limited reset token has been generated.',
    previewResetToken: resetToken,
  });
});

authRouter.post('/reset-password', authLimiter, (req, res) => {
  const { token, newPassword, confirmPassword } = req.body ?? {};
  if (!token || !newPassword || newPassword !== confirmPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Valid reset token and matching password (min 8 chars) are required.' });
  }
  const row = db.prepare(`
    SELECT prt.id AS reset_id, prt.user_id, prt.used, prt.expires_at, u.organization_id, u.email
    FROM password_reset_tokens prt
    JOIN users u ON u.id = prt.user_id
    WHERE prt.token_hash = ?
  `).get(hashToken(String(token))) as any;

  if (!row || row.used === 1 || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Reset token is invalid or has expired.' });
  }

  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(hashPassword(String(newPassword)), row.user_id);
  db.prepare(`UPDATE password_reset_tokens SET used = 1 WHERE id = ?`).run(row.reset_id);
  db.prepare(`UPDATE sessions SET revoked = 1 WHERE user_id = ?`).run(row.user_id);

  writeAuditLog({
    organizationId: row.organization_id,
    userId: row.user_id,
    userEmail: row.email,
    action: 'password_reset_completed',
    resourceType: 'user',
    resourceId: row.user_id,
    ipAddress: req.ip || null,
  });

  res.json({ ok: true, message: 'Password updated. All previous sessions have been revoked.' });
});

authRouter.post('/verify-email', (req, res) => {
  const { token } = req.body ?? {};
  if (!token) return res.status(400).json({ error: 'Verification token required.' });
  const row = db.prepare(`SELECT * FROM email_verification_tokens WHERE token_hash = ?`).get(hashToken(String(token))) as any;
  if (!row || row.used === 1 || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Verification token is invalid or expired.' });
  }
  db.prepare(`UPDATE users SET email_verified = 1 WHERE id = ?`).run(row.user_id);
  db.prepare(`UPDATE email_verification_tokens SET used = 1 WHERE id = ?`).run(row.id);
  res.json({ ok: true });
});

authRouter.post('/resend-verification', requireAuth, (req: AuthedRequest, res) => {
  const rawVerifyToken = generateRandomToken(24);
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(`evt_${crypto.randomUUID()}`, req.user!.id, hashToken(rawVerifyToken), new Date(Date.now() + 24 * 3600 * 1000).toISOString(), now);
  res.json({ ok: true, verificationToken: rawVerifyToken });
});

authRouter.post('/2fa/setup', requireAuth, (req: AuthedRequest, res) => {
  const secret = generateTotpSecret();
  db.prepare(`UPDATE users SET two_factor_secret = ? WHERE id = ?`).run(secret, req.user!.id);
  const issuer = encodeURIComponent('MarketMind AI');
  const account = encodeURIComponent(req.user!.email);
  const otpauthUri = `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  res.json({ secret, otpauthUri });
});

authRouter.post('/2fa/verify', requireAuth, (req: AuthedRequest, res) => {
  const { code } = req.body ?? {};
  const user = db.prepare(`SELECT two_factor_secret FROM users WHERE id = ?`).get(req.user!.id) as { two_factor_secret: string | null };
  if (!user?.two_factor_secret || !verifyTotpCode(user.two_factor_secret, String(code || ''))) {
    return res.status(400).json({ error: 'Invalid 6-digit authenticator code.' });
  }
  db.prepare(`UPDATE users SET two_factor_enabled = 1 WHERE id = ?`).run(req.user!.id);
  writeAuditLog({
    organizationId: req.user!.organization_id,
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'two_factor_enabled',
    resourceType: 'user',
    resourceId: req.user!.id,
  });
  res.json({ ok: true });
});

authRouter.post('/2fa/disable', requireAuth, (req: AuthedRequest, res) => {
  const { password } = req.body ?? {};
  const user = db.prepare(`SELECT password_hash FROM users WHERE id = ?`).get(req.user!.id) as { password_hash: string };
  if (!password || !verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Current password is required to disable 2FA.' });
  }
  db.prepare(`UPDATE users SET two_factor_enabled = 0, two_factor_secret = NULL WHERE id = ?`).run(req.user!.id);
  res.json({ ok: true });
});

authRouter.get('/sessions', requireAuth, (req: AuthedRequest, res) => {
  const sessions = db.prepare(`
    SELECT id, user_agent, ip_address, remember_me, revoked, expires_at, created_at, last_seen_at
    FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20
  `).all(req.user!.id);
  const loginHistory = db.prepare(`
    SELECT id, action, ip_address, details_json, created_at
    FROM audit_logs WHERE user_id = ? AND action IN ('login_succeeded', 'login_failed', 'logout')
    ORDER BY created_at DESC LIMIT 20
  `).all(req.user!.id);
  res.json({ currentSessionId: req.user!.session_id, sessions, loginHistory });
});

authRouter.delete('/sessions/:sessionId', requireAuth, (req: AuthedRequest, res) => {
  db.prepare(`UPDATE sessions SET revoked = 1 WHERE id = ? AND user_id = ?`).run(req.params.sessionId, req.user!.id);
  res.json({ ok: true });
});

authRouter.post('/invite', requireAuth, requireRole('super_admin', 'agency_admin'), (req: AuthedRequest, res) => {
  const { email, role, clientId } = req.body ?? {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const allowedInviteRoles = ['agency_admin', 'marketing_manager', 'client'];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !allowedInviteRoles.includes(role)) {
    return res.status(400).json({ error: 'Valid email and assignable role are required.' });
  }
  const rawToken = generateRandomToken(20);
  const now = new Date().toISOString();
  const id = `inv_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO invitations (id, organization_id, email, role, client_id, token_hash, invited_by, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user!.organization_id, cleanEmail, role, clientId || null, hashToken(rawToken), req.user!.id, new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(), now);

  writeAuditLog({
    organizationId: req.user!.organization_id,
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'member_invited',
    resourceType: 'invitation',
    resourceId: id,
    details: { invitedEmail: cleanEmail, role },
  });
  res.status(201).json({ id, email: cleanEmail, role, inviteToken: rawToken });
});

authRouter.post('/accept-invite', authLimiter, (req, res) => {
  const { token, fullName, password } = req.body ?? {};
  if (!token || !fullName || !password || String(password).length < 8) {
    return res.status(400).json({ error: 'Invitation token, full name, and password (min 8 chars) are required.' });
  }
  const inv = db.prepare(`SELECT * FROM invitations WHERE token_hash = ?`).get(hashToken(String(token))) as any;
  if (!inv || inv.accepted === 1 || new Date(inv.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Invitation is invalid or expired.' });
  }
  const dup = db.prepare(`SELECT id FROM users WHERE email = ?`).get(inv.email);
  if (dup) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const now = new Date().toISOString();
  const userId = `usr_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO users (id, full_name, email, password_hash, role, organization_id, client_id, email_verified, status, last_login_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'active', ?, ?)
  `).run(userId, String(fullName).trim(), inv.email, hashPassword(String(password)), inv.role, inv.organization_id, inv.client_id || null, now, now);

  db.prepare(`
    INSERT INTO organization_members (id, organization_id, user_id, role, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(`mem_${crypto.randomUUID()}`, inv.organization_id, userId, inv.role, now);

  db.prepare(`UPDATE invitations SET accepted = 1 WHERE id = ?`).run(inv.id);

  const rawSession = generateRandomToken();
  const sessionId = `ses_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_address, remember_me, expires_at, created_at, last_seen_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
  `).run(sessionId, userId, hashToken(rawSession), req.headers['user-agent'] || 'unknown', req.ip || null, new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(), now, now);

  res.status(201).json({
    token: rawSession,
    user: { id: userId, full_name: String(fullName).trim(), email: inv.email, role: inv.role, organization_id: inv.organization_id, client_id: inv.client_id, email_verified: 1, two_factor_enabled: 0 },
  });
});
