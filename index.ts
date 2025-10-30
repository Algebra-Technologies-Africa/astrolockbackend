import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import deviceRoute from './src/routes/deviceRoute.js';
import paymentRoute from './src/routes/paymentRoute.js';
import settingsRoute from './src/routes/settingsRoute.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// ✅ Enhanced CORS configuration with Next.js frontend
app.use(cors({
  origin: [
    'http://localhost:3000',           // Next.js local
    'http://169.254.123.216:3000',     // Next.js network
    'http://192.168.0.183:5000',       // Backend network
    'http://localhost:5000',           // Backend local
    '*'                                 // Allow all (for development)
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Accept', 'Authorization'],
  credentials: true
}));

app.use(express.json());

// ✅ Add request logging
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// Routes - Make sure these match your API calls
app.use('/api/devices', deviceRoute);
app.use('/api/payments', paymentRoute);
app.use('/api/settings', settingsRoute);  // Changed from /price to /settings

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
      devices: '/api/devices',
      payments: '/api/payments',
      settings: '/api/settings'
    }
  });
});

// ✅ 404 handler - helps debug missing routes
app.use((req, res) => {
  console.log(`❌ 404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
    method: req.method,
    availableRoutes: [
      '/api/devices',
      '/api/payments',
      '/api/settings',
      '/health'
    ]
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
  console.log(`📍 Network: http://192.168.0.183:${PORT}`);
  console.log(`📍 Health: http://localhost:${PORT}/health`);
  console.log('');
  console.log('📡 API Endpoints:');
  console.log(`   - Devices:  http://localhost:${PORT}/api/devices`);
  console.log(`   - Payments: http://localhost:${PORT}/api/payments`);
  console.log(`   - Settings: http://localhost:${PORT}/api/settings`);
  console.log('');
  console.log('🌐 Frontend URLs:');
  console.log(`   - Local:   http://localhost:3000`);
  console.log(`   - Network: http://169.254.123.216:3000`);
  console.log('🚀 ========================================');
});
















// import 'dotenv/config';
// import express from 'express';
// import cors from 'cors';
// import  deviceRoute  from './src/routes/deviceRoute.js';
// import  paymentRoute from './src/routes/paymentRoute.js';
// import  settingsRoute from './src/routes/settingsRoute.js';

// const app = express();
// const PORT = Number(process.env.PORT) || 5000;

// // ✅ Enhanced CORS configuration
// app.use(cors({
//   origin: '*',
//   methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
//   allowedHeaders: ['Content-Type', 'Accept']
// }));

// app.use(express.json());

// // ✅ Add request logging
// app.use((req, res, next) => {
//   console.log(`📨 ${req.method} ${req.path}`);
//   next();
// });

// // Routes
// app.use('/api/devices', deviceRoute);
// app.use('/api/payments', paymentRoute);
// app.use('/api/price', settingsRoute );

// // Health check
// app.get('/health', (req, res) => {
//   res.json({ 
//     status: 'OK', 
//     timestamp: new Date().toISOString(),
//     message: 'Backend is running!'
//   });
// });

// // ✅ Root endpoint
// app.get('/', (req, res) => {
//   res.json({
//     message: 'Prepaid Lock Backend API',
//     version: '1.0.0',
//     endpoints: {
//       health: '/health',
//       devices: '/api/devices'
//     }
//   });
// });

// // ✅ Error handling
// app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
//   console.error('❌ Server error:', err);
//   res.status(500).json({
//     success: false,
//     error: err.message || 'Internal server error'
//   });
// });

// // ✅ Listen on all interfaces
// app.listen(PORT, '0.0.0.0', () => {
//   console.log('🚀 ========================================');
//   console.log(`✅ Server running on port ${PORT}`);
//   console.log(`📍 Local: http://localhost:${PORT}`);
//   console.log(`📍 Network: http://192.168.0.183:${PORT}`);
//   console.log(`📍 API: http://192.168.0.183:${PORT}/api/devices`);
//   console.log('🚀 ========================================');
// });