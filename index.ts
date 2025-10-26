// import express from 'express';
// import cors from 'cors';
// import { devicesRoutes } from './src/routes/devicesRoutes.js';

// const app = express();
// // Fix the PORT underline by explicitly defining it as number
// const PORT = Number(process.env.PORT) || 3000;

// app.use(cors());
// app.use(express.json());

// // Routes
// app.use('/api/devices', devicesRoutes);

// // Health check
// app.get('/health', (req, res) => {
//   res.json({ status: 'OK', timestamp: new Date().toISOString() });
// });

// // ✅ FIXED - Added '0.0.0.0' to accept external connections
// app.listen(PORT, '0.0.0.0', () => {
//   console.log(`Server running on port ${PORT}`);
//   console.log(`Accessible via: http://192.168.77.53:${PORT}`);
// });


import express from 'express';
import cors from 'cors';
import { devicesRoutes } from './src/routes/devicesRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// ✅ Enhanced CORS configuration
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Accept']
}));

app.use(express.json());

// ✅ Add request logging
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/devices', devicesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Backend is running!'
  });
});

// ✅ Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Prepaid Lock Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      devices: '/api/devices'
    }
  });
});

// ✅ Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Server error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// ✅ Listen on all interfaces
app.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 ========================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`📍 Network: http://192.168.203.53:${PORT}`);
  console.log(`📍 API: http://192.168.203.53:${PORT}/api/devices`);
  console.log('🚀 ========================================');
});