import { PrismaClient } from '../generated/prisma/index.js';
import { 
  CreateAppSettingInput, 
  UpdateAppSettingInput,
  CreateAndroidVersionPricingInput,
  UpdateAndroidVersionPricingInput
} from '../schema/SettingSchema.js';

const prisma = new PrismaClient();

// App Settings Service
export const appSettingsService = {
  async createSetting(data: CreateAppSettingInput) {
    return await prisma.app_settings.create({
      data: {
        ...data,
        updated_at: new Date(),
      }
    });
  },

  async getAllSettings() {
    return await prisma.app_settings.findMany();
  },

  async getSettingByKey(key: string) {
    return await prisma.app_settings.findUnique({
      where: { setting_key: key }
    });
  },

  async updateSetting(key: string, value: string) {
    return await prisma.app_settings.update({
      where: { setting_key: key },
      data: {
        setting_value: value,
        updated_at: new Date(),
      }
    });
  },

  async upsertSetting(key: string, value: string, description?: string) {
    return await prisma.app_settings.upsert({
      where: { setting_key: key },
      update: {
        setting_value: value,
        updated_at: new Date(),
      },
      create: {
        setting_key: key,
        setting_value: value,
        description,
        updated_at: new Date(),
      }
    });
  },

  async deleteSetting(key: string) {
    return await prisma.app_settings.delete({
      where: { setting_key: key }
    });
  }
};

// Android Version Pricing Service (store in app_settings as JSON)
export const androidVersionPricingService = {
  PRICING_KEY: 'android_version_pricing',

  async getAllPricing() {
    const setting = await appSettingsService.getSettingByKey(this.PRICING_KEY);
    if (!setting || !setting.setting_value) {
      return [];
    }
    return JSON.parse(setting.setting_value);
  },

  async getPricingByVersion(version: number) {
    const allPricing = await this.getAllPricing();
    return allPricing.find((p: any) => p.android_version === version && p.is_active);
  },

  async setPricing(pricing: CreateAndroidVersionPricingInput[]) {
    await appSettingsService.upsertSetting(
      this.PRICING_KEY,
      JSON.stringify(pricing),
      'Pricing configuration for different Android versions'
    );
    return pricing;
  },

  async addPricing(pricing: CreateAndroidVersionPricingInput) {
    const allPricing = await this.getAllPricing();
    const newPricing = {
      id: `pricing-${Date.now()}`,
      ...pricing,
      created_at: new Date(),
      updated_at: new Date(),
    };
    allPricing.push(newPricing);
    await this.setPricing(allPricing);
    return newPricing;
  },

  async updatePricing(id: string, data: UpdateAndroidVersionPricingInput) {
    const allPricing = await this.getAllPricing();
    const index = allPricing.findIndex((p: any) => p.id === id);
    if (index === -1) {
      throw new Error('Pricing not found');
    }
    allPricing[index] = {
      ...allPricing[index],
      ...data,
      updated_at: new Date(),
    };
    await this.setPricing(allPricing);
    return allPricing[index];
  },

  async initializeDefaultPricing() {
    const existing = await this.getAllPricing();
    if (existing.length > 0) {
      return existing;
    }

    // Default pricing for Android 11+
    const defaultPricing = [
      { android_version: 11, price: 190, currency: 'USD', is_active: true },
      { android_version: 12, price: 200, currency: 'USD', is_active: true },
      { android_version: 13, price: 210, currency: 'USD', is_active: true },
      { android_version: 14, price: 220, currency: 'USD', is_active: true },
      { android_version: 15, price: 230, currency: 'USD', is_active: true },
    ];

    return await this.setPricing(defaultPricing);
  }
};

// Token Attempt Tracking Service (store in app_settings as JSON)
export const tokenAttemptService = {
  ATTEMPTS_KEY: 'token_attempts',

  async getAllAttempts() {
    const setting = await appSettingsService.getSettingByKey(this.ATTEMPTS_KEY);
    if (!setting || !setting.setting_value) {
      return [];
    }
    return JSON.parse(setting.setting_value);
  },

  async getAttemptByAndroidId(androidId: string) {
    const allAttempts = await this.getAllAttempts();
    return allAttempts.find((a: any) => a.android_id === androidId);
  },

  async saveAttempts(attempts: any[]) {
    await appSettingsService.upsertSetting(
      this.ATTEMPTS_KEY,
      JSON.stringify(attempts),
      'Token verification attempt tracking'
    );
  },

  async checkAndUpdateAttempts(androidId: string, success: boolean) {
    const allAttempts = await this.getAllAttempts();
    let attempt = allAttempts.find((a: any) => a.android_id === androidId);
    
    const now = new Date();

    if (!attempt) {
      attempt = {
        id: `attempt-${Date.now()}`,
        android_id: androidId,
        attempt_count: 0,
        last_attempt_at: null,
        locked_until: null,
        total_failures: 0,
        created_at: now,
        updated_at: now,
      };
      allAttempts.push(attempt);
    }

    // Check if locked
    if (attempt.locked_until && new Date(attempt.locked_until) > now) {
      const remainingTime = Math.ceil((new Date(attempt.locked_until).getTime() - now.getTime()) / 1000);
      throw new Error(`Too many failed attempts. Try again in ${remainingTime} seconds`);
    }

    if (success) {
      // Reset on success
      attempt.attempt_count = 0;
      attempt.total_failures = 0;
      attempt.locked_until = null;
      attempt.last_attempt_at = now;
      attempt.updated_at = now;
    } else {
      // Increment failures
      attempt.attempt_count++;
      attempt.total_failures++;
      attempt.last_attempt_at = now;
      attempt.updated_at = now;

      // Apply lockout logic
      if (attempt.attempt_count === 3) {
        // First 3 failures: 30 seconds
        attempt.locked_until = new Date(now.getTime() + 30 * 1000);
        attempt.attempt_count = 0;
      } else if (attempt.total_failures >= 5 && attempt.total_failures < 7) {
        // After 3 failed + 2 more: 30 minutes
        attempt.locked_until = new Date(now.getTime() + 30 * 60 * 1000);
        attempt.attempt_count = 0;
      } else if (attempt.total_failures >= 7 && attempt.total_failures < 8) {
        // After that + 1 more: 12 hours
        attempt.locked_until = new Date(now.getTime() + 12 * 60 * 60 * 1000);
        attempt.attempt_count = 0;
      } else if (attempt.total_failures >= 8 && attempt.total_failures < 9) {
        // After that + 1 more: 24 hours
        attempt.locked_until = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        attempt.attempt_count = 0;
      } else if (attempt.total_failures >= 9) {
        // After that: 3 days then reset to 3 attempts
        attempt.locked_until = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
        attempt.total_failures = 0;
        attempt.attempt_count = 0;
      }
    }

    await this.saveAttempts(allAttempts);
    return attempt;
  }
};