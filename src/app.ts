import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import movieRoutes from './routes/movies';
import reviewRoutes from './routes/reviews';
import { errorHandler } from './middleware/errors';

const app = express();
app.use(express.json());

app.get('/api-docs.json', (_req, res) => { res.json(swaggerSpec); });
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/movies', movieRoutes);
app.use(reviewRoutes);

app.use((_req, res) => { res.status(404).json({ message: 'Not found' }); });
app.use(errorHandler);

export default app;
