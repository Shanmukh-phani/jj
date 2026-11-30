import mongoose from 'mongoose';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const shutdownTimeoutMs = 10_000;
let server;
let shuttingDown = false;

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`${signal} received. Shutting down.`);

  const forceExit = setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, shutdownTimeoutMs);
  forceExit.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }

    await mongoose.disconnect();
    clearTimeout(forceExit);
    process.exit(exitCode);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  shutdown('uncaughtException', 1);
});

async function migrateLegacyData() {
  const { Enquiry } = await import('./models/Enquiry.js');
  const closed = await Enquiry.updateMany({ status: 'closed' }, { $set: { status: 'completed' } });
  if (closed.modifiedCount) {
    console.log(`Migrated ${closed.modifiedCount} enquiries from closed → completed`);
  }
}

async function start() {
  try {
    await connectDB();
    console.log('MongoDB connected');
    await migrateLegacyData();

    server = app.listen(env.port, () => {
      console.log(`J & J Interiors API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
