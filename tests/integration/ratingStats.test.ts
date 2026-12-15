import { Types } from 'mongoose';
import Review, { getRatingStats } from '../../src/models/review';
import { connectDb, clearDb, closeDb } from '../db';

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

const movie = new Types.ObjectId();
const review = (rating: number, m = movie) => ({ movie: m, user: new Types.ObjectId(), rating, text: 'ok' });

describe('getRatingStats', () => {
  it('returns zero reviews and a null average for an unreviewed movie', async () => {
    expect(await getRatingStats(movie)).toEqual({ reviewCount: 0, averageRating: null });
  });

  it('averages only the given movie, rounded to 2 decimals', async () => {
    await Review.create([review(7), review(8), review(8), review(1, new Types.ObjectId())]);
    expect(await getRatingStats(String(movie))).toEqual({ reviewCount: 3, averageRating: 7.67 });
  });
});

describe('Review model', () => {
  it.each([0, 11, 7.5])('rejects rating %s (must be an integer 1-10)', async (rating) => {
    await expect(Review.create(review(rating))).rejects.toThrow();
  });

  it('allows only one review per user per movie', async () => {
    const r = review(5);
    await Review.create(r);
    await expect(Review.create({ ...r, rating: 6 })).rejects.toThrow(/duplicate key/);
  });
});
