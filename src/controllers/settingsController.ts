import { Request, Response } from 'express';
import { 
  appSettingsService, 
  androidVersionPricingService 
} from '../services/appSettingsService.js';
import { 
  CreateAppSettingSchema,
  CreateAndroidVersionPricingSchema 
} from '../schema/SettingSchema.js';

export const settingsController = {
  // App Settings
  async createSetting(req: Request, res: Response) {
    try {
      const validatedData = CreateAppSettingSchema.parse(req.body);
      const setting = await appSettingsService.createSetting(validatedData);
      res.status(201).json({ success: true, data: setting });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async getAllSettings(req: Request, res: Response) {
    try {
      const settings = await appSettingsService.getAllSettings();
      res.json({ success: true, data: settings });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getSettingByKey(req: Request, res: Response) {
    try {
      const setting = await appSettingsService.getSettingByKey(req.params.key);
      if (!setting) {
        return res.status(404).json({ success: false, error: 'Setting not found' });
      }
      res.json({ success: true, data: setting });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updateSetting(req: Request, res: Response) {
    try {
      const { value } = req.body;
      const setting = await appSettingsService.updateSetting(req.params.key, value);
      res.json({ success: true, data: setting });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async upsertSetting(req: Request, res: Response) {
    try {
      const { key, value, description } = req.body;
      const setting = await appSettingsService.upsertSetting(key, value, description);
      res.json({ success: true, data: setting });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async deleteSetting(req: Request, res: Response) {
    try {
      await appSettingsService.deleteSetting(req.params.key);
      res.json({ success: true, message: 'Setting deleted' });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // Android Version Pricing
  async getAllPricing(req: Request, res: Response) {
    try {
      const pricing = await androidVersionPricingService.getAllPricing();
      res.json({ success: true, data: pricing });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPricingByVersion(req: Request, res: Response) {
    try {
      const version = parseInt(req.params.version);
      const pricing = await androidVersionPricingService.getPricingByVersion(version);
      if (!pricing) {
        return res.status(404).json({ 
          success: false, 
          error: 'No pricing found for this Android version' 
        });
      }
      res.json({ success: true, data: pricing });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async addPricing(req: Request, res: Response) {
    try {
      const validatedData = CreateAndroidVersionPricingSchema.parse(req.body);
      const pricing = await androidVersionPricingService.addPricing(validatedData);
      res.status(201).json({ success: true, data: pricing });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async updatePricing(req: Request, res: Response) {
    try {
      const pricing = await androidVersionPricingService.updatePricing(
        req.params.id,
        req.body
      );
      res.json({ success: true, data: pricing });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async initializeDefaultPricing(req: Request, res: Response) {
    try {
      const pricing = await androidVersionPricingService.initializeDefaultPricing();
      res.json({ 
        success: true, 
        data: pricing,
        message: 'Default pricing initialized' 
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};