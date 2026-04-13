import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import analyzeRoutes from './routes/analyzeRoutes.js';
import humanizeRoutes from './routes/humanizeRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(
  cors({
    origin: clientOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan('dev'));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false
  })
);

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ai-plagiarism-humanizer-server'
  });
});

app.use('/analyze', analyzeRoutes);
app.use('/humanize', humanizeRoutes);
app.use('/history', historyRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/humanize', humanizeRoutes);
app.use('/api/history', historyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
