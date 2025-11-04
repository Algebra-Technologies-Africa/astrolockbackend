// // import { Router } from 'express';
// // import { deviceController } from '../controllers/deviceController';

// // const router = Router();

// // // Device CRUD Routes
// // router.post('/', deviceController.createDevice);
// // router.get('/', deviceController.getDevices);
// // router.get('/statistics', deviceController.getDeviceStatistics);
// // router.get('/search', deviceController.searchDevices);
// // router.get('/online', deviceController.getOnlineDevices);
// // router.get('/locked', deviceController.getLockedDevices);
// // router.get('/:id', deviceController.getDeviceById);
// // router.get('/android/:androidId', deviceController.getDeviceByAndroidId);
// // router.put('/:id', deviceController.updateDevice);
// // router.delete('/:id', deviceController.deleteDevice);

// // // Device Status Routes
// // router.patch('/status/:androidId', deviceController.updateDeviceStatus);
// // router.post('/register/:androidId', deviceController.registerDevice);

// // // Token Management Routes
// // router.post('/token/generate', deviceController.generateToken);
// // router.post('/token/verify', deviceController.verifyToken);

// // export default router;






// import { Router } from 'express';
// import { deviceController } from '../controllers/deviceController.js';

// const router = Router();

// // ✅ IMPORTANT: Order matters! Put specific routes BEFORE dynamic ones

// // Statistics (must be before /:id)
// router.get('/statistics', deviceController.getDeviceStatistics);

// // Search (must be before /:id)
// router.get('/search', deviceController.searchDevices);

// // Filter routes (must be before /:id)
// router.get('/online', deviceController.getOnlineDevices);
// router.get('/locked', deviceController.getLockedDevices);

// // Get device by Android ID (must be before /:id to avoid conflict)
// router.get('/android/:androidId', deviceController.getDeviceByAndroidId);

// // Basic CRUD routes
// router.post('/', deviceController.createDevice);
// router.get('/', deviceController.getDevices);
// router.get('/:id', deviceController.getDeviceById);
// router.put('/:id', deviceController.updateDevice);
// router.delete('/:id', deviceController.deleteDevice);

// // Device status and registration
// router.patch('/status/:androidId', deviceController.updateDeviceStatus);
// router.post('/register/:androidId', deviceController.registerDevice);

// export default router;













// routes/deviceRoutes.ts
import { Router } from 'express';
import { deviceController } from '../controllers/deviceController.js';

const router = Router();

// ✅ IMPORTANT: Order matters! Put specific routes BEFORE dynamic ones

// Statistics (must be before /:id)
router.get('/statistics', deviceController.getDeviceStatistics);

// Add this route
router.get('/devices/locations', deviceController.getDevicesWithLocations);

// Search (must be before /:id)
router.get('/search', deviceController.searchDevices);

// Filter routes (must be before /:id)
router.get('/online', deviceController.getOnlineDevices);
router.get('/locked', deviceController.getLockedDevices);
router.get('/active', deviceController.getActiveDevices); // 🔥 NEW

// Get device by Android ID (must be before /:id to avoid conflict)
router.get('/android/:androidId', deviceController.getDeviceByAndroidId);

// Basic CRUD routes
router.post('/', deviceController.createDevice);
router.get('/', deviceController.getDevices);
router.get('/:id', deviceController.getDeviceById);
router.put('/:id', deviceController.updateDevice);
router.delete('/:id', deviceController.deleteDevice);

// Device status and registration
router.patch('/status/:androidId', deviceController.updateDeviceStatus);
router.post('/register/:androidId', deviceController.registerDevice);

// 🔥 NEW: Activate/Deactivate device
router.patch('/toggle-active/:androidId', deviceController.toggleDeviceActive);

// Token Management Routes
router.post('/token/generate', deviceController.generateToken);
router.post('/token/verify', deviceController.verifyToken);

export default router;