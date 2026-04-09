import app from './src/app.js';
import env, { validateEnv } from './src/config/env.js';
import { connectDB, disconnectDB } from './src/config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
function ensureUploadDir() {
  const uploadDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('Created uploads directory');
  }
}

async function startServer() {
  try {
    validateEnv();
    console.log(`Environment: ${env.NODE_ENV}`);

    ensureUploadDir();
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`\nServer running on http://localhost:${env.PORT}`);
      console.log(`Health check: http://localhost:${env.PORT}/api/health\n`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
      setTimeout(() => { console.error('Forced shutdown'); process.exit(1); }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('unhandledRejection', (reason) => console.error('Unhandled Rejection:', reason));
    process.on('uncaughtException', (error) => { console.error('Uncaught Exception:', error); process.exit(1); });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
