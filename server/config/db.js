import mongoose from 'mongoose';

const DEFAULT_OPTIONS = {
  serverSelectionTimeoutMS: 5000,
};

export const connectDB = async (mongoUri) => {
  if (!mongoUri || !mongoUri.trim()) {
    throw new Error(
      'MONGODB_URI is not configured. Copy server/.env.example to server/.env and set your MongoDB connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri, DEFAULT_OPTIONS);
  return conn;
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

export const getDbStateLabel = (readyState = mongoose.connection.readyState) => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[readyState] || 'unknown';
};
