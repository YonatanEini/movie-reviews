import { Schema, model } from 'mongoose';

const movieSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1888, max: new Date().getFullYear() + 10 },
    genre: { type: String, required: true, trim: true },
    director: { type: String, required: true, trim: true },
    actors: { type: [String], default: [] },
    description: { type: String, default: '' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default model('Movie', movieSchema);
