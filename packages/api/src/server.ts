/**
 * tRPC Server
 * Serves the API routers via Express
 */
import * as dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import * as trpcExpress from '@trpc/server/adapters/express';
import { appRouter } from './routers';
import { createContext } from './context';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

// Create Express app
const app = express();

// Disable strict routing to prevent redirects on trailing slashes
app.set('strict routing', false);
app.set('case sensitive routing', false);

// CORS deve vir ANTES do body parser
// IMPORTANT: Must allow OPTIONS for preflight requests
app.use(cors({
  origin: (origin, callback) => {
    // In development, allow all origins for easier debugging
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }
    
    const allowedOrigins = [
      'http://localhost:8081', // Expo web
      'http://127.0.0.1:8081', // Expo web (127.0.0.1)
      'http://localhost:19006', // Expo web alternative
      'exp://localhost:8081', // Expo mobile
    ];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar'],
  preflightContinue: false,
  optionsSuccessStatus: 204,
}));

// Aumentar limite de payload para suportar imagens em base64 (100MB)
// IMPORTANTE: Configurar ANTES de montar o tRPC handler
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    env: {
      googleCloudApiKey: !!process.env.GOOGLE_CLOUD_API_KEY,
      openaiApiKey: !!process.env.OPENAI_API_KEY,
      databaseUrl: !!process.env.DATABASE_URL,
    },
  });
});

// Mount tRPC handler using Express adapter
app.use(
  '/api/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 Backend API Server started!');
  console.log('');
  console.log(`📡 HTTP Server: http://localhost:${PORT}`);
  console.log(`📡 tRPC Endpoint: http://localhost:${PORT}/api/trpc`);
  console.log(`💚 Health Check: http://localhost:${PORT}/health`);
  console.log('');
  console.log('Environment:');
  console.log(`  - Google Cloud API Key: ${process.env.GOOGLE_CLOUD_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`  - OpenAI API Key: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`  - Database URL: ${process.env.DATABASE_URL ? '✅ Configured' : '❌ Missing'}`);
  console.log('');
});
