import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

const app = createApp({ clientUrl: env.clientUrl });

let server;

const startServer = async () => {
  try {
    const conn = await connectDB(env.mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.warn(
      'Starting server in degraded mode. DB-backed routes will return HTTP 503 until MongoDB is reachable.'
    );
  }

  server = app.listen(env.port, () => {
    console.log(`DevTrack API listening on http://localhost:${env.port}`);
  });
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
