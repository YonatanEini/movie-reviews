import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';

// Express 5 forwards rejected promises here, so controllers need no try/catch.
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof MongooseError.ValidationError) return res.status(400).json({ message: err.message });
  if (err instanceof MongooseError.CastError) return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ message: 'Already exists' });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ message: err.message }); // body-parser: bad JSON, too large
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}
