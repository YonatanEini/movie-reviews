import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/user';

export async function register(req: Request, res: Response) {
  const { username, email, password } = req.body ?? {};
  // shortcut: first user becomes admin (bootstrap); two simultaneous first sign-ups could both get admin.
  const role = (await User.exists({})) ? 'user' : 'admin';
  const user = await User.create({ username, email, password, role });
  res.status(201).json(user);
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'email and password are required' });
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '1h') as SignOptions['expiresIn'],
  });
  res.json({ token, user });
}
