import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import searchRouter from './routes/search.js';
import hospitalsRouter from './routes/hospitals.js';
import doctorsRouter from './routes/doctors.js';
import { connectCache, disconnectCache } from './cache.js';
import { prisma } from './prisma.js';

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'search-api' });
});

app.use('/api/search', searchRouter);
app.use('/api/hospitals', hospitalsRouter);
app.use('/api/doctors', doctorsRouter);

app.use((error, _req, res, _next) => {
  if (error?.name === 'ZodError') {
    return res.status(400).json({
      message: 'Invalid request parameters',
      issues: error.issues,
    });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error' });
});

const server = app.listen(port, () => {
  console.log(`Search API listening on http://localhost:${port}`);
  connectCache().catch((error) => {
    console.warn('Redis cache disabled:', error.message);
  });
});

const shutdown = async () => {
  server.close(async () => {
    await disconnectCache();
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
