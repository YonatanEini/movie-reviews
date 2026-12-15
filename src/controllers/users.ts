import { Request, Response } from 'express';
import User from '../models/user';

export async function me(req: Request, res: Response) {
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}

export async function listUsers(_req: Request, res: Response) {
  res.json(await User.find().sort({ createdAt: 1 }));
}

// The new role applies from the user's next login, because the role is inside the JWT.
export async function setRole(req: Request, res: Response) {
  const { role } = req.body ?? {};
  if (!['user', 'admin'].includes(role)) return res.status(400).json({ message: "role must be 'user' or 'admin'" });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}
