import { z } from 'zod';

export const DeviceSchema = z.object({
  id: z.string().uuid().optional(),
  android_id: z.string().min(1).max(255),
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
  company: z.string().max(100).default("Algebra Technologies").optional(),
  is_locked: z.boolean().default(true).optional(),
  is_permanent_unlock: z.boolean().default(false).optional(),
  is_blocked: z.boolean().default(false).optional(),
  is_online: z.boolean().default(false).optional(),
  balance: z.number().optional().nullable(),
  total_debt: z.number().optional().nullable(),
  days_remaining: z.number().int().optional().nullable(),
  registered: z.boolean().default(false).optional(),
  registered_at: z.date().optional().nullable(),
  registration_method: z.string().max(100).optional().nullable(),
  device_token_hash: z.string().max(255).optional().nullable(),
  token_salt: z.string().max(255).optional().nullable(),
  token_expires: z.date().optional().nullable(),
  last_token_used_at: z.date().optional().nullable(),
  last_latitude: z.number().optional().nullable(),
  last_longitude: z.number().optional().nullable(),
  created_at: z.date().default(() => new Date()).optional(),
  updated_at: z.date().default(() => new Date()).optional(),
  last_seen: z.date().default(() => new Date()).optional(),
});

export const CreateDeviceSchema = DeviceSchema.omit({
  id: true,
  created_at: true,
  updated_at: true
});

export const UpdateDeviceSchema = CreateDeviceSchema.partial();

export type Device = z.infer<typeof DeviceSchema>;
export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;



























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
//   company: z.string().max(100).default("Algebra Technologies").optional(),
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
//   created_at: z.date().default(new Date()).optional(),
//   updated_at: z.date().default(new Date()).optional(),
//   last_seen: z.date().default(new Date()).optional(),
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