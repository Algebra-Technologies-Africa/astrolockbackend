import { z } from 'zod';

// Payment Method Schema
export const PaymentMethodSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().max(50),
  type: z.enum(['mobile_money', 'bank_card', 'cash', 'other']),
  description: z.string().optional().nullable(),
  is_active: z.boolean().default(true).optional(),
  created_at: z.date().default(() => new Date()).optional(),
});

export const CreatePaymentMethodSchema = PaymentMethodSchema.omit({
  id: true,
  created_at: true,
});

export const UpdatePaymentMethodSchema = CreatePaymentMethodSchema.partial();

// Payment Plan Schema
export const PaymentPlanSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().max(100),
  days: z.number().int().positive(),
  default_amount: z.number().positive(),
  currency: z.string().length(3).default('USD').optional(),
  is_active: z.boolean().default(true).optional(),
  created_at: z.date().default(() => new Date()).optional(),
});

export const CreatePaymentPlanSchema = PaymentPlanSchema.omit({
  id: true,
  created_at: true,
});

export const UpdatePaymentPlanSchema = CreatePaymentPlanSchema.partial();

// Payment Schema
export const PaymentSchema = z.object({
  id: z.string().uuid().optional(),
  method_id: z.string().uuid().optional().nullable(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('USD').optional(),
  status: z.enum(['pending', 'completed', 'failed', 'cancelled']).default('pending').optional(),
  transaction_id: z.string().max(255).optional().nullable(),
  created_at: z.date().default(() => new Date()).optional(),
  updated_at: z.date().default(() => new Date()).optional(),
  mobile_number: z.string().max(20).optional().nullable(),
  reference_code: z.string().max(100).optional().nullable(),
  card_holder_name: z.string().max(100).optional().nullable(),
  card_number: z.string().max(20).optional().nullable(),
  expiry_date: z.string().max(7).optional().nullable(),
  cvv: z.string().max(4).optional().nullable(),
  gateway_response: z.any().optional().nullable(),
  payment_plan_id: z.string().uuid().optional().nullable(),
  payment_method_id: z.string().uuid().optional().nullable(),
  android_id: z.string().max(255), // Link to device
});

export const CreatePaymentSchema = PaymentSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  transaction_id: true,
});

export const UpdatePaymentSchema = CreatePaymentSchema.partial();

// Types
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export type CreatePaymentMethodInput = z.infer<typeof CreatePaymentMethodSchema>;
export type UpdatePaymentMethodInput = z.infer<typeof UpdatePaymentMethodSchema>;

export type PaymentPlan = z.infer<typeof PaymentPlanSchema>;
export type CreatePaymentPlanInput = z.infer<typeof CreatePaymentPlanSchema>;
export type UpdatePaymentPlanInput = z.infer<typeof UpdatePaymentPlanSchema>;

export type Payment = z.infer<typeof PaymentSchema>;
export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
export type UpdatePaymentInput = z.infer<typeof UpdatePaymentSchema>;