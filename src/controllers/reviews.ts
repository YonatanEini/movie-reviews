import { Request, Response } from 'express';
import Review from '../models/review';
import Movie from '../models/movie';
import { canModify } from '../middleware/auth';
import { pick } from '../utils';

const FIELDS = ['rating', 'text'];

export async function listReviews(req: Request, res: Response) {
  if (!(await Movie.exists({ _id: req.params.movieId }))) return res.status(404).json({ message: 'Movie not found' });
  res.json(await Review.find({ movie: req.params.movieId }).populate('user', 'username').sort({ createdAt: -1 }));
}

export async function getReview(req: Request, res: Response) {
  const review = await Review.findById(req.params.id).populate('user', 'username');
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json(review);
}

export async function createReview(req: Request, res: Response) {
  if (!(await Movie.exists({ _id: req.params.movieId }))) return res.status(404).json({ message: 'Movie not found' });
  const review = await Review.create({ ...pick(req.body, FIELDS), movie: req.params.movieId, user: req.user!.id });
  res.status(201).json(review);
}

export async function updateReview(req: Request, res: Response) {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (!canModify(req.user!, review.user)) return res.status(403).json({ message: 'Not your review' });
  review.set(pick(req.body, FIELDS));
  res.json(await review.save());
}

export async function deleteReview(req: Request, res: Response) {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (!canModify(req.user!, review.user)) return res.status(403).json({ message: 'Not your review' });
  await review.deleteOne();
  res.status(204).end();
}
