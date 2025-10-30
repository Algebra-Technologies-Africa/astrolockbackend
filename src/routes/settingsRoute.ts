import { Router } from 'express';
import { settingsController } from '../controllers/settingsController.js';

const router = Router();

// App Settings Routes
router.post('/', settingsController.createSetting);
router.get('/', settingsController.getAllSettings);
router.get('/:key', settingsController.getSettingByKey);
router.put('/:key', settingsController.updateSetting);
router.post('/upsert', settingsController.upsertSetting);
router.delete('/:key', settingsController.deleteSetting);

// Android Version Pricing Routes
router.get('/pricing/all', settingsController.getAllPricing);
router.get('/pricing/:version', settingsController.getPricingByVersion);
router.post('/pricing', settingsController.addPricing);
router.put('/pricing/:id', settingsController.updatePricing);
router.post('/pricing/initialize', settingsController.initializeDefaultPricing);

export default router;