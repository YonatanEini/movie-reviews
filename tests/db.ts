import mongoose from 'mongoose';

export const connectDb = async () => {
  await mongoose.connect(process.env.MONGO_URI!);
  // Build unique indexes before tests rely on them.
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
};
// deleteMany, not dropDatabase, so unique indexes survive between tests.
export const clearDb = () =>
  Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
export const closeDb = async () => {
  await mongoose.connection.db!.dropDatabase();
  await mongoose.disconnect();
};
