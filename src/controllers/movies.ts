import { Request, Response } from 'express';
import Movie from '../models/movie';
import Review, { getRatingStats } from '../models/review';
import { canModify } from '../middleware/auth';
import { pick } from '../utils';

const FIELDS = ['title', 'year', 'genre', 'director', 'actors', 'description'];
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const contains = (s: unknown) => new RegExp(escapeRegex(String(s)), 'i');

export function buildMovieFilter(q: Record<string, unknown>) {
  const filter: Record<string, any> = {};
  if (q.title) filter.title = contains(q.title);
  if (q.genre) filter.genre = contains(q.genre);
  if (q.director) filter.director = contains(q.director);
  if (q.actor) filter.actors = contains(q.actor);
  if (q.year) filter.year = Number(q.year);
  return filter;
}

export async function listMovies(req: Request, res: Response) {
  // shortcut: no pagination, add limit/skip when the catalogue grows large.
  res.json(await Movie.find(buildMovieFilter(req.query)).sort({ title: 1 }));
}

export async function getMovie(req: Request, res: Response) {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  res.json({ ...movie.toJSON(), ...(await getRatingStats(movie._id)) });
}

export async function createMovie(req: Request, res: Response) {
  const movie = await Movie.create({ ...pick(req.body, FIELDS), createdBy: req.user!.id });
  res.status(201).json(movie);
}

export async function updateMovie(req: Request, res: Response) {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  if (!canModify(req.user!, movie.createdBy)) return res.status(403).json({ message: 'Not your movie' });
  movie.set(pick(req.body, FIELDS));
  res.json(await movie.save());
}

export async function deleteMovie(req: Request, res: Response) {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  if (!canModify(req.user!, movie.createdBy)) return res.status(403).json({ message: 'Not your movie' });
  await Review.deleteMany({ movie: movie._id });
  await movie.deleteOne();
  res.status(204).end();
}
