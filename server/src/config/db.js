import mongoose from 'mongoose';
import env from './env.js';

export async function connectDB() {
  const MAX_RETRIES = 3;
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      const conn = await mongoose.connect(env.MONGODB_URI);
      console.log(`MongoDB connected: ${conn.connection.host}`);

      mongoose.connection.on('error', (err) => {
        console.error('MongoDB connection error:', err.message);
      });
      mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected. Reconnecting...');
      });

      return conn;
    } catch (error) {
      retries++;
      console.error(`MongoDB connection attempt ${retries}/${MAX_RETRIES} failed:`, error.message);
      if (retries >= MAX_RETRIES) {
        console.error('Could not connect to MongoDB. Exiting...');
        process.exit(1);
      }
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

export async function disconnectDB() {
  try {
    await mongoose.disconnect();
    console.log('MongoDB disconnected gracefully');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error.message);
  }
}
