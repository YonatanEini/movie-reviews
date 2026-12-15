// Tests use their own database so they never touch dev data.
process.env.MONGO_URI = 'mongodb://localhost:27017/movie-reviews-test';
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
