import { z } from 'zod';

// App Settings Schema
export const AppSettingSchema = z.object({
  id: z.string().uuid().optional(),
  setting_key: z.string().max(100),
  setting_value: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  updated_at: z.date().default(() => new Date()).optional(),
});

export const CreateAppSettingSchema = AppSettingSchema.omit({
  id: true,
  updated_at: true,
});

export const UpdateAppSettingSchema = CreateAppSettingSchema.partial();

// Token Attempt Tracking Schema
export const TokenAttemptSchema = z.object({
  id: z.string().uuid().optional(),
  android_id: z.string().max(255),
  attempt_count: z.number().int().min(0).default(0),
  last_attempt_at: z.date().optional().nullable(),
  locked_until: z.date().optional().nullable(),
  total_failures: z.number().int().min(0).default(0),
  created_at: z.date().default(() => new Date()).optional(),
  updated_at: z.date().default(() => new Date()).optional(),
});

export const CreateTokenAttemptSchema = TokenAttemptSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const UpdateTokenAttemptSchema = CreateTokenAttemptSchema.partial();

// Android Version Pricing Schema
export const AndroidVersionPricingSchema = z.object({
  id: z.string().uuid().optional(),
  android_version: z.number().int().min(1),
  price: z.number().positive(),
  currency: z.string().length(3).default('USD').optional(),
  is_active: z.boolean().default(true).optional(),
  created_at: z.date().default(() => new Date()).optional(),
  updated_at: z.date().default(() => new Date()).optional(),
});

export const CreateAndroidVersionPricingSchema = AndroidVersionPricingSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const UpdateAndroidVersionPricingSchema = CreateAndroidVersionPricingSchema.partial();

// Types
export type AppSetting = z.infer<typeof AppSettingSchema>;
export type CreateAppSettingInput = z.infer<typeof CreateAppSettingSchema>;
export type UpdateAppSettingInput = z.infer<typeof UpdateAppSettingSchema>;

export type TokenAttempt = z.infer<typeof TokenAttemptSchema>;
export type CreateTokenAttemptInput = z.infer<typeof CreateTokenAttemptSchema>;
export type UpdateTokenAttemptInput = z.infer<typeof UpdateTokenAttemptSchema>;

export type AndroidVersionPricing = z.infer<typeof AndroidVersionPricingSchema>;
export type CreateAndroidVersionPricingInput = z.infer<typeof CreateAndroidVersionPricingSchema>;
export type UpdateAndroidVersionPricingInput = z.infer<typeof UpdateAndroidVersionPricingSchema>;