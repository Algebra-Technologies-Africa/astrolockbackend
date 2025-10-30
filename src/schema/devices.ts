// import { z } from 'zod';

// export const DeviceSchema = z.object({
//   id: z.string().uuid().optional(),
//   android_id: z.string().min(1).max(255),
//   imei1: z.string().max(255).optional().nullable(),
//   imei2: z.string().max(255).optional().nullable(),
//   serial_number: z.string().max(255).optional().nullable(),
//   device_model: z.string().max(100).optional().nullable(),
//   manufacturer: z.string().max(100).optional().nullable(),
//   android_version: z.string().max(50).optional().nullable(),
//   sim_serial_1: z.string().max(255).optional().nullable(),
//   sim_serial_2: z.string().max(255).optional().nullable(),
//   phone_number_1: z.string().max(50).optional().nullable(),
//   phone_number_2: z.string().max(50).optional().nullable(),
//   sim_slots: z.number().int().min(1).max(2).default(1).optional(),
//   original_sim_serial: z.string().max(255).optional().nullable(),
//   original_imei: z.string().max(255).optional().nullable(),
//   company: z.string().max(100).default("Astro Mobiles").optional(),
//   is_locked: z.boolean().default(true).optional(),
//   is_permanent_unlock: z.boolean().default(false).optional(),
//   is_blocked: z.boolean().default(false).optional(),
//   is_online: z.boolean().default(false).optional(),
//   balance: z.number().optional().nullable(),
//   total_debt: z.number().optional().nullable(),
//   days_remaining: z.number().int().optional().nullable(),
//   registered: z.boolean().default(false).optional(),
//   registered_at: z.date().optional().nullable(),
//   registration_method: z.string().max(100).optional().nullable(),
//   device_token_hash: z.string().max(255).optional().nullable(),
//   token_salt: z.string().max(255).optional().nullable(),
//   token_expires: z.date().optional().nullable(),
//   last_token_used_at: z.date().optional().nullable(),
//   last_latitude: z.number().optional().nullable(),
//   last_longitude: z.number().optional().nullable(),
//   created_at: z.date().default(() => new Date()).optional(),
//   updated_at: z.date().default(() => new Date()).optional(),
//   last_seen: z.date().default(() => new Date()).optional(),
// });

// export const CreateDeviceSchema = DeviceSchema.omit({
//   id: true,
//   created_at: true,
//   updated_at: true
// });

// export const UpdateDeviceSchema = CreateDeviceSchema.partial();

// export type Device = z.infer<typeof DeviceSchema>;
// export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
// export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;









// schema/devices.ts
import { z } from 'zod';

export const DeviceSchema = z.object({
  id: z.string().uuid().optional(),
  android_id: z.string().min(1).max(255),
  
  // User Information
  user_name: z.string().min(2).max(100).optional().nullable(),
  user_gender: z.enum(['male', 'female', 'other']).optional().nullable(),
  user_date_of_birth: z.date().optional().nullable(),
  user_age: z.number().int().min(0).max(150).optional().nullable(),
  
  // Device Information
  imei1: z.string().max(255).optional().nullable(),
  imei2: z.string().max(255).optional().nullable(),
  serial_number: z.string().max(255).optional().nullable(),
  device_model: z.string().max(100).optional().nullable(),
  manufacturer: z.string().max(100).optional().nullable(),
  android_version: z.string().max(50).optional().nullable(),
  sim_serial_1: z.string().max(255).optional().nullable(),
  sim_serial_2: z.string().max(255).optional().nullable(),
  phone_number_1: z.string().max(50).optional().nullable(),
  phone_number_2: z.string().max(50).optional().nullable(),
  sim_slots: z.number().int().min(1).max(2).default(1).optional(),
  original_sim_serial: z.string().max(255).optional().nullable(),
  original_imei: z.string().max(255).optional().nullable(),
  company: z.string().max(100).default("Astro Mobiles").optional(),
  
  // Device Status
  is_locked: z.boolean().default(true).optional(),
  is_permanent_unlock: z.boolean().default(false).optional(),
  is_blocked: z.boolean().default(false).optional(),
  is_online: z.boolean().default(false).optional(),
  is_active: z.boolean().default(true).optional(), // NEW: Can deactivate device
  
  // Financial Information
  balance: z.number().optional().nullable(),
  total_debt: z.number().optional().nullable(),
  days_remaining: z.number().int().optional().nullable(),
  device_price: z.number().optional().nullable(), // NEW: Store device price
  amount_paid: z.number().default(0).optional(), // NEW: Track payments
  remaining_balance: z.number().optional().nullable(), // NEW: Calculate remaining
  
  // Registration
  registered: z.boolean().default(false).optional(),
  registered_at: z.date().optional().nullable(),
  registration_method: z.string().max(100).optional().nullable(),
  
  // Token Management
  device_token_hash: z.string().max(255).optional().nullable(),
  token_salt: z.string().max(255).optional().nullable(),
  token_expires: z.date().optional().nullable(),
  last_token_used_at: z.date().optional().nullable(),
  token_usage_count: z.number().int().default(0).optional(), // NEW: Track token usage
  
  // Location
  last_latitude: z.number().optional().nullable(),
  last_longitude: z.number().optional().nullable(),
  
  // Timestamps
  created_at: z.date().default(() => new Date()).optional(),
  updated_at: z.date().default(() => new Date()).optional(),
  last_seen: z.date().default(() => new Date()).optional(),
});

export const CreateDeviceSchema = DeviceSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  token_usage_count: true,
});

export const UpdateDeviceSchema = CreateDeviceSchema.partial();

// NEW: User Registration Schema (First Payment)
export const UserRegistrationSchema = z.object({
  android_id: z.string().min(1),
  user_name: z.string().min(2).max(100),
  user_gender: z.enum(['male', 'female', 'other']),
  user_date_of_birth: z.string().or(z.date()),
  payment_amount: z.number().min(1),
  payment_method_id: z.string().uuid(),
});

export type Device = z.infer<typeof DeviceSchema>;
export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;
export type UserRegistrationInput = z.infer<typeof UserRegistrationSchema>;















