import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Job from './src/models/Job.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MONGODB_URI = process.env.MONGODB_URI;

async function seedJobs() {
  try {
    if (!MONGODB_URI) { console.error('MONGODB_URI not set in .env'); process.exit(1); }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const jobsPath = path.join(__dirname, 'src', 'data', 'jobs.json');
    const jobsData = JSON.parse(fs.readFileSync(jobsPath, 'utf-8'));

    const deleteResult = await Job.deleteMany({});
    console.log(`Cleared ${deleteResult.deletedCount} existing jobs`);

    const jobsWithDates = jobsData.map((job) => ({
      ...job,
      postedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000),
      isActive: true,
    }));

    const insertResult = await Job.insertMany(jobsWithDates);
    console.log(`Seeded ${insertResult.length} jobs successfully!`);

    const categories = {};
    insertResult.forEach((j) => { categories[j.category] = (categories[j.category] || 0) + 1; });
    console.log('\nJobs by category:');
    Object.entries(categories).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => console.log(`  ${cat}: ${count}`));
  } catch (error) {
    console.error('Seeding failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  }
}

seedJobs();
