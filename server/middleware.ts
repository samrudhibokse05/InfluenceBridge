import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { BackendUser } from './store/jsonStore';

export interface AuthRequest extends Request {
  authUser?: BackendUser;
}

export class HttpError extends Error {
  constructor(public status: number, message: string, public code = 'HTTP_ERROR', public details?: unknown) {
    super(message);
  }
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }
  return secret || 'development-only-change-me';
}

export function authenticate(storeUsers: () => BackendUser[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return next(new HttpError(401, 'Authentication required', 'UNAUTHENTICATED'));
    }
    try {
      const payload = jwt.verify(header.slice(7), getJwtSecret()) as { sub: string };
      const user = storeUsers().find((item) => item.id === payload.sub);
      if (!user) return next(new HttpError(401, 'User not found', 'UNAUTHENTICATED'));
      if (user.status === 'Suspended') return next(new HttpError(403, 'Account suspended', 'ACCOUNT_SUSPENDED'));
      req.authUser = user;
      next();
    } catch {
      next(new HttpError(401, 'Invalid or expired token', 'INVALID_TOKEN'));
    }
  };
}

export function authorize(...roles: BackendUser['role'][]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.authUser) return next(new HttpError(401, 'Authentication required', 'UNAUTHENTICATED'));
    if (!roles.includes(req.authUser.role)) return next(new HttpError(403, 'Insufficient permissions', 'FORBIDDEN'));
    next();
  };
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
  }
  console.error(err);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
}
