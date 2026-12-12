import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { syncStaffUser } from '../db/repository.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  staffRole?: 'admin' | 'staff';
}

const DEFAULT_ADMIN_EMAILS = ['shivammaury1020@gmail.com'];

export function getConfiguredAdminEmails(): string[] {
  const fromEnv = (process.env['ADMIN_EMAILS'] || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...fromEnv]));
}

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;

    const email = (decoded.email || '').toLowerCase();
    const configuredAdmins = getConfiguredAdminEmails();
    const isInitialAdmin = Boolean(email && configuredAdmins.includes(email));

    const staffRecord = await syncStaffUser({
      uid: decoded.uid,
      email: decoded.email || '',
      displayName: decoded.name || '',
      defaultRole: isInitialAdmin ? 'admin' : 'staff',
    });

    if (staffRecord.role !== 'admin') {
      res.status(403).json({
        error: 'Access restricted to authorised hospital administrators.',
        email: decoded.email || '',
      });
      return;
    }

    req.staffRole = 'admin';
    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
    return;
  }
};
