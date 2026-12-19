import mongoose from 'mongoose';
import { getDbStateLabel } from '../config/db.js';

export const getHealth = (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = getDbStateLabel(readyState);
  const isHealthy = readyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    service: 'DevTrack API',
    database: dbStatus,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};
