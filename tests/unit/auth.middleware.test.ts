import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { authenticate, requireAdmin, canModify } from '../../src/middleware/auth';

const res = () => {
  const r = {} as Response;
  r.status = jest.fn().mockReturnValue(r);
  r.json = jest.fn().mockReturnValue(r);
  return r;
};
const req = (authorization?: string) => ({ headers: { authorization } }) as Request;

describe('authenticate', () => {
  it('puts the token payload on req.user and calls next', () => {
    const token = jwt.sign({ id: 'u1', role: 'user' }, process.env.JWT_SECRET!);
    const r = req(`Bearer ${token}`);
    const next = jest.fn();
    authenticate(r, res(), next);
    expect(next).toHaveBeenCalled();
    expect(r.user).toMatchObject({ id: 'u1', role: 'user' });
  });

  it('returns 401 without a token', () => {
    const r = res();
    const next = jest.fn();
    authenticate(req(), r, next);
    expect(r.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 for a token signed with another secret', () => {
    const r = res();
    authenticate(req(`Bearer ${jwt.sign({ id: 'u1' }, 'other-secret')}`), r, jest.fn());
    expect(r.status).toHaveBeenCalledWith(401);
  });
});

describe('requireAdmin', () => {
  it('lets admins through', () => {
    const next = jest.fn();
    requireAdmin({ user: { id: 'a', role: 'admin' } } as Request, res(), next);
    expect(next).toHaveBeenCalled();
  });

  it('returns 403 for regular users', () => {
    const r = res();
    requireAdmin({ user: { id: 'u', role: 'user' } } as Request, r, jest.fn());
    expect(r.status).toHaveBeenCalledWith(403);
  });
});

describe('canModify', () => {
  it('allows the owner', () => expect(canModify({ id: 'u1', role: 'user' }, 'u1')).toBe(true));
  it('allows an admin on any resource', () => expect(canModify({ id: 'a', role: 'admin' }, 'u1')).toBe(true));
  it('denies other users', () => expect(canModify({ id: 'u2', role: 'user' }, 'u1')).toBe(false));
});
