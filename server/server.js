import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

import applicantRoutes from './routes/applicants.js';
import pageRoutes from './routes/pages.js';
import site from './config/site.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const isProduction = process.env.NODE_ENV === 'production';

const app = express();

// Render and most hosts sit behind a proxy
app.set('trust proxy', 1);

// Templates
app.set('view engine', 'ejs');
app.set('views', path.join(rootDir, 'views'));
app.locals.site = site;
app.locals.year = new Date().getFullYear();

// Security headers
app.use(helmet());

// CORS is only needed if another website calls /api.
// Set CORS_ORIGINS in .env (comma separated) to allow specific origins.
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (allowedOrigins.length) {
  app.use('/api', cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
  }));
}

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (CSS, JS, images)
app.use(express.static(path.join(rootDir, 'public'), {
  maxAge: isProduction ? '1d' : 0
}));

// API
app.use('/api/applicants', applicantRoutes);

// Pages
app.use('/', pageRoutes);

// 404
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'Not found' });
  }
  res.status(404).render('404', { page: '404' });
});

// Error handler (upload errors, malformed JSON, anything unexpected)
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const isUploadError = err instanceof multer.MulterError;
  const status = isUploadError ? 400 : err.status || 500;

  if (status >= 500) console.error(err);

  if (req.path.startsWith('/api')) {
    return res.status(status).json({
      message: status >= 500 ? 'Something went wrong on the server.' : err.message
    });
  }

  res.status(status).render('error', { page: 'error', status });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`${site.name} server running on port ${PORT}`);
});
