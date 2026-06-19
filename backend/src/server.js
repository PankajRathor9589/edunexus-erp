import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import 'express-async-errors';
import mongoSanitize from 'express-mongo-sanitize';
import connectDB from './config/db.js';
import { validateEnv } from './config/validateEnv.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import schoolRoutes from './routes/schoolRoutes.js';
import errorHandler from './middlewares/errorHandler.js';
import notFoundHandler from './middlewares/notFoundHandler.js';
import rateLimiter from './middlewares/rateLimiter.js';

dotenv.config();
validateEnv();

const app = express();
const PORT = process.env.PORT || 4000;

app.set('trust proxy', 1);
app.use(rateLimiter);
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(mongoSanitize());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({ status: 'success', message: 'EduNexus ERP backend is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/schools', schoolRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = http.createServer(app);

const start = async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    server.listen(PORT, () => {
      console.log(`EduNexus ERP backend listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Startup failed:', error.message);
    process.exit(1);
  }
};

start();
