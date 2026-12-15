import express from 'express';
import authRoutes from './routes/auth';
import { errorHandler } from './middleware/errors';

const app = express();
app.use(express.json());

app.use('/auth', authRoutes);

app.use((_req, res) => { res.status(404).json({ message: 'Not found' }); });
app.use(errorHandler);

export default app;
