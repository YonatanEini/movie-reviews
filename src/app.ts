import express from 'express';
import authRoutes from './routes/auth';
import movieRoutes from './routes/movies';
import userRoutes from './routes/users';
import reviewRoutes from './routes/reviews';
import { errorHandler } from './middleware/errors';

const app = express();
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/movies', movieRoutes);
app.use(reviewRoutes);

app.use((_req, res) => { res.status(404).json({ message: 'Not found' }); });
app.use(errorHandler);

export default app;
