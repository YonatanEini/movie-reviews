import { Schema, Types, model } from 'mongoose';

const reviewSchema = new Schema(
  {
    movie: { type: Schema.Types.ObjectId, ref: 'Movie', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 10, validate: { validator: Number.isInteger, message: 'rating must be an integer' } },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
);
reviewSchema.index({ movie: 1, user: 1 }, { unique: true }); // one review per user per movie

const Review = model('Review', reviewSchema);
export default Review;

export async function getRatingStats(movieId: string | Types.ObjectId) {
  const [stats] = await Review.aggregate([
    { $match: { movie: new Types.ObjectId(movieId) } },
    { $group: { _id: null, reviewCount: { $sum: 1 }, avg: { $avg: '$rating' } } },
  ]);
  return stats
    ? { reviewCount: stats.reviewCount, averageRating: Math.round(stats.avg * 100) / 100 }
    : { reviewCount: 0, averageRating: null };
}
