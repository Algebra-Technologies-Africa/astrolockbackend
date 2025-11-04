// import { Router } from 'express';
// import { paymentController } from '../controllers/paymentController.js';

// const router = Router();

// // Payment Methods Routes
// router.post('/methods', paymentController.createPaymentMethod);
// router.get('/methods', paymentController.getPaymentMethods);
// router.get('/methods/:id', paymentController.getPaymentMethodById);
// router.put('/methods/:id', paymentController.updatePaymentMethod);
// router.delete('/methods/:id', paymentController.deletePaymentMethod);

// // Payment Plans Routes
// router.post('/plans', paymentController.createPaymentPlan);
// router.get('/plans', paymentController.getPaymentPlans);
// router.get('/plans/:id', paymentController.getPaymentPlanById);
// router.put('/plans/:id', paymentController.updatePaymentPlan);

// // Payments Routes
// router.post('/', paymentController.createPayment);
// router.get('/', paymentController.getPayments);
// router.get('/statistics', paymentController.getPaymentStatistics);
// router.get('/:id', paymentController.getPaymentById);
// router.get('/android/:androidId', paymentController.getPaymentsByAndroidId);
// router.put('/:id', paymentController.updatePayment);
// router.post('/:id/process', paymentController.processPayment);

// export default router;











// routes/paymentRoutes.ts - SIMPLIFIED
import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';

const router = Router();

// Payment Methods Routes
router.post('/methods', paymentController.createPaymentMethod);
router.get('/methods', paymentController.getPaymentMethods);
router.get('/methods/:id', paymentController.getPaymentMethodById);
router.put('/methods/:id', paymentController.updatePaymentMethod);
router.delete('/methods/:id', paymentController.deletePaymentMethod);

// Payment Plans Routes
router.post('/plans', paymentController.createPaymentPlan);
router.get('/plans', paymentController.getPaymentPlans);
router.get('/plans/:id', paymentController.getPaymentPlanById);
router.put('/plans/:id', paymentController.updatePaymentPlan);

// Statistics (must be before /:id)
router.get('/statistics', paymentController.getPaymentStatistics);
router.get('/devices-by-status', paymentController.getDevicesByPaymentStatus);

// 🔥 UNIFIED PAYMENTS ROUTE - Auto-detects first payment
// Just use POST /payments for ALL payments (first or regular)
router.post('/', paymentController.createPayment);
router.get('/', paymentController.getPayments);
router.get('/:id', paymentController.getPaymentById);
router.get('/android/:androidId', paymentController.getPaymentsByAndroidId);
router.put('/:id', paymentController.updatePayment);
router.post('/:id/process', paymentController.processPayment);
router.delete('/:id', paymentController.deletePayment);

export default router;