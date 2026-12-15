import { Types } from 'mongoose';
import Movie from '../../src/models/movie';
import { connectDb, clearDb, closeDb } from '../db';

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

const valid = { title: 'Inception', year: 2010, genre: 'Sci-Fi', director: 'Christopher Nolan', createdBy: new Types.ObjectId() };

describe('Movie model', () => {
  it('saves a valid movie with default empty actors', async () => {
    const movie = await Movie.create(valid);
    expect(movie.actors).toEqual([]);
  });

  it.each(['title', 'year', 'genre', 'director'])('requires %s', async (field) => {
    await expect(Movie.create({ ...valid, [field]: undefined })).rejects.toThrow(/required/);
  });

  it('rejects a year before cinema existed', async () => {
    await expect(Movie.create({ ...valid, year: 1500 })).rejects.toThrow();
  });
});
