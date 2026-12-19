import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export const requireDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(503, 'Database is currently unavailable. Please try again later.')
    );
  }
  return next();
};
