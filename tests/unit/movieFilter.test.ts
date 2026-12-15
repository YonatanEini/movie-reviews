import { buildMovieFilter } from '../../src/controllers/movies';

describe('buildMovieFilter', () => {
  it('returns an empty filter when there is no query', () => {
    expect(buildMovieFilter({})).toEqual({});
  });

  it('matches text fields partially and case-insensitively', () => {
    const f = buildMovieFilter({ title: 'matrix', director: 'Wach' });
    expect(f.title.test('The Matrix')).toBe(true);
    expect(f.director.test('Lana Wachowski')).toBe(true);
  });

  it('searches actors inside the actors array', () => {
    expect(buildMovieFilter({ actor: 'reeves' }).actors.test('Keanu Reeves')).toBe(true);
  });

  it('matches the year exactly as a number', () => {
    expect(buildMovieFilter({ year: '1999' })).toEqual({ year: 1999 });
  });

  it('treats regex characters as plain text', () => {
    const f = buildMovieFilter({ title: '(.*' });
    expect(f.title.test('anything')).toBe(false);
    expect(f.title.test('a (.* b')).toBe(true);
  });
});
