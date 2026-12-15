import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app';

const port = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI!).then(() => {
  app.listen(port, () => console.log(`API on http://localhost:${port} - docs at /api-docs`));
});
