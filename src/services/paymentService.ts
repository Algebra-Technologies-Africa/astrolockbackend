// import { PrismaClient } from '../generated/prisma/index.js';
// import { 
//   CreatePaymentInput, 
//   UpdatePaymentInput,
//   CreatePaymentPlanInput,
//   UpdatePaymentPlanInput,
//   CreatePaymentMethodInput,
//   UpdatePaymentMethodInput
// } from '../schema/paymentSchema.js';
// import { devicesService } from './devicesService.js';
// import { androidVersionPricingService } from './appSettingsService.js';
// import crypto from 'crypto';

// const prisma = new PrismaClient();

// // Helper function to convert Decimal to number
// const toNumber = (value: any): number => {
//   if (typeof value === 'number') return value;
//   if (value && typeof value.toNumber === 'function') return value.toNumber();
//   return parseFloat(value?.toString() || '0');
// };

// // Helper function to generate ZESA-style token
// const generatePaymentToken = (androidId: string, amount: number): string => {
//   const timestamp = Date.now();
//   const hash = crypto.createHash('sha256')
//     .update(`${androidId}-${amount}-${timestamp}`)
//     .digest('hex')
//     .substring(0, 16)
//     .toUpperCase();
  
//   // Format as XXXX-XXXX-XXXX-XXXX (like ZESA token)
//   return hash.match(/.{1,4}/g)?.join('-') || hash;
// };

// export const paymentService = {
//   // Payment Methods
//   async createPaymentMethod(data: CreatePaymentMethodInput) {
//     return await prisma.payment_methods.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentMethods() {
//     return await prisma.payment_methods.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentMethodById(id: string) {
//     return await prisma.payment_methods.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentMethod(id: string, data: UpdatePaymentMethodInput) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data
//     });
//   },

//   async deletePaymentMethod(id: string) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data: { is_active: false }
//     });
//   },

//   // Payment Plans
//   async createPaymentPlan(data: CreatePaymentPlanInput) {
//     return await prisma.payment_plans.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentPlans() {
//     return await prisma.payment_plans.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentPlanById(id: string) {
//     return await prisma.payment_plans.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentPlan(id: string, data: UpdatePaymentPlanInput) {
//     return await prisma.payment_plans.update({
//       where: { id },
//       data
//     });
//   },

//   // 🔥 GET DEVICE PRICE BASED ON ANDROID VERSION
//   async getDevicePrice(androidId: string) {
//     const device = await devicesService.getDeviceByAndroidId(androidId);
//     if (!device) {
//       throw new Error('Device not found');
//     }

//     const androidVersion = device.android_version ? parseInt(device.android_version) : 0;
//     const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
    
//     if (!pricing && androidVersion >= 11) {
//       throw new Error(`No pricing found for Android version ${androidVersion}`);
//     }

//     return {
//       device,
//       pricing: pricing ? {
//         version: androidVersion,
//         price: toNumber(pricing.price),
//         currency: pricing.currency,
//       } : null,
//     };
//   },

//   // 🔥 CALCULATE DEVICE BALANCE AND DEBT
//   async calculateDeviceBalance(androidId: string) {
//     const { device, pricing } = await this.getDevicePrice(androidId);
    
//     if (!pricing) {
//       throw new Error('Cannot calculate balance - no pricing available');
//     }

//     const currentBalance = device.balance ? toNumber(device.balance) : 0;
//     const totalPrice = pricing.price;
//     const totalPaid = currentBalance;
//     const remainingBalance = totalPrice - totalPaid;
//     const isFullyPaid = remainingBalance <= 0;
//     const percentagePaid = (totalPaid / totalPrice) * 100;

//     return {
//       androidId,
//       deviceModel: device.device_model,
//       androidVersion: pricing.version,
//       totalPrice,
//       totalPaid,
//       remainingBalance: Math.max(0, remainingBalance),
//       isFullyPaid,
//       percentagePaid: Math.min(100, percentagePaid),
//       currency: pricing.currency,
//     };
//   },

//   // 🔥 CALCULATE SESSION DAYS BASED ON PAYMENT
//   // Formula: $100 = 5 days (probability-based for 6 months = 180 days)
//   calculateSessionDays(amount: number): number {
//     const ratePerDay = 100 / 5; // $20 per day
//     const days = Math.floor(amount / ratePerDay);
//     return days;
//   },

//   // 🔥 CREATE UNLOCK CODE FOR PAYMENT
//   async createUnlockCode(deviceId: string, sessionDays: number, codeType: 'temporary' | 'permanent' = 'temporary') {
//     const code = generatePaymentToken(deviceId, Date.now());
//     const expiresAt = new Date();
//     expiresAt.setDate(expiresAt.getDate() + sessionDays);

//     const unlockCode = await prisma.unlock_codes.create({
//       data: {
//         device_id: deviceId,
//         code: code,
//         code_type: codeType,
//         days_valid: sessionDays,
//         is_used: false,
//         expires_at: codeType === 'permanent' ? null : expiresAt,
//         created_at: new Date(),
//       }
//     });

//     return unlockCode;
//   },

//   // Payments
//   async createPayment(data: CreatePaymentInput) {
//     const { device, pricing } = await this.getDevicePrice(data.android_id);

//     if (!pricing) {
//       throw new Error('No pricing available for this device');
//     }

//     // Verify amount doesn't exceed remaining balance
//     const balance = await this.calculateDeviceBalance(data.android_id);
//     if (data.amount > balance.remainingBalance) {
//       throw new Error(
//         `Payment amount ($${data.amount}) exceeds remaining balance ($${balance.remainingBalance})`
//       );
//     }

//     // Calculate session days for this payment
//     const sessionDays = this.calculateSessionDays(data.amount);

//     // Create payment
//     const payment = await prisma.payments.create({
//       data: {
//         ...data,
//         transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//         session_days: sessionDays,
//         created_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     // Create unlock code for this payment
//     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//     return {
//       ...payment,
//       unlockCode: unlockCode.code,
//       sessionDays,
//       expiresAt: unlockCode.expires_at,
//       message: `Payment created. Unlock code generated with ${sessionDays} days validity.`,
//     };
//   },

//   async getPayments() {
//     return await prisma.payments.findMany({
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentById(id: string) {
//     return await prisma.payments.findUnique({
//       where: { id },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       }
//     });
//   },

//   async getPaymentsByAndroidId(androidId: string) {
//     return await prisma.payments.findMany({
//       where: { android_id: androidId },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async updatePayment(id: string, data: UpdatePaymentInput) {
//     return await prisma.payments.update({
//       where: { id },
//       data: {
//         ...data,
//         updated_at: new Date(),
//       }
//     });
//   },

//   // 🔥 PROCESS PAYMENT WITH BALANCE TRACKING
//   async processPayment(id: string, status: 'completed' | 'failed') {
//     const payment = await prisma.payments.findUnique({ where: { id } });
//     if (!payment) {
//       throw new Error('Payment not found');
//     }

//     const updatedPayment = await prisma.payments.update({
//       where: { id },
//       data: {
//         status,
//         processed_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     if (status === 'completed') {
//       const device = await devicesService.getDeviceByAndroidId(payment.android_id);
//       if (device) {
//         const currentBalance = device.balance ? toNumber(device.balance) : 0;
//         const paymentAmount = toNumber(payment.amount);
//         const newBalance = currentBalance + paymentAmount;

//         // Calculate new session days
//         const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
//         const currentDays = device.days_remaining || 0;
//         const totalDays = currentDays + sessionDays;

//         // Check if device is fully paid
//         const balanceInfo = await this.calculateDeviceBalance(payment.android_id);
//         const isFullyPaid = balanceInfo.isFullyPaid;

//         // Update device
//         await devicesService.updateDevice(device.id!, {
//           balance: newBalance,
//           days_remaining: totalDays,
//           is_locked: false,
//           is_permanent_unlock: isFullyPaid, // 🔥 UNLOCK FOREVER IF FULLY PAID
//           updated_at: new Date(),
//         });

//         // 🔥 Generate permanent unlock code if fully paid
//         if (isFullyPaid) {
//           const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
//           const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
//           return {
//             ...updatedPayment,
//             message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
//             balanceInfo,
//             permanentUnlockCode: permanentUnlockCode.code,
//             deviceToken: deviceToken.token,
//             tokenExpires: deviceToken.expires,
//             permanentUnlock: true,
//           };
//         }

//         return {
//           ...updatedPayment,
//           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${balanceInfo.remainingBalance}`,
//           balanceInfo,
//           sessionDays: totalDays,
//         };
//       }
//     }

//     return updatedPayment;
//   },

//   // 🔥 VERIFY UNLOCK CODE
//   async verifyUnlockCode(deviceId: string, code: string) {
//     const unlockCode = await prisma.unlock_codes.findFirst({
//       where: {
//         device_id: deviceId,
//         code: code,
//         is_used: false,
//       }
//     });

//     if (!unlockCode) {
//       return {
//         valid: false,
//         message: 'Invalid or already used unlock code',
//       };
//     }

//     // Check if code is expired (for temporary codes)
//     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
//       if (new Date() > unlockCode.expires_at) {
//         return {
//           valid: false,
//           message: 'Unlock code has expired',
//         };
//       }
//     }

//     // Mark code as used
//     await prisma.unlock_codes.update({
//       where: { id: unlockCode.id },
//       data: {
//         is_used: true,
//         used_at: new Date(),
//       }
//     });

//     return {
//       valid: true,
//       message: 'Unlock code verified successfully',
//       codeType: unlockCode.code_type,
//       daysValid: unlockCode.days_valid,
//       expiresAt: unlockCode.expires_at,
//     };
//   },

//   // 🔥 GET UNLOCK CODES FOR DEVICE
//   async getUnlockCodesByDeviceId(deviceId: string) {
//     return await prisma.unlock_codes.findMany({
//       where: { device_id: deviceId },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   // 🔥 GET ALL PAYMENT STATISTICS
//   async getPaymentStatistics() {
//     const totalPayments = await prisma.payments.count();
//     const completedPayments = await prisma.payments.count({
//       where: { status: 'completed' }
//     });
//     const pendingPayments = await prisma.payments.count({
//       where: { status: 'pending' }
//     });
//     const failedPayments = await prisma.payments.count({
//       where: { status: 'failed' }
//     });

//     const totalRevenueResult = await prisma.payments.aggregate({
//       where: { status: 'completed' },
//       _sum: { amount: true }
//     });

//     const totalRevenue = totalRevenueResult._sum.amount 
//       ? toNumber(totalRevenueResult._sum.amount) 
//       : 0;

//     // Get all devices with pricing
//     const devices = await prisma.devices.findMany();
//     let totalExpectedRevenue = 0;
//     let totalDebt = 0;
//     let fullyPaidDevices = 0;

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
//         totalExpectedRevenue += balance.totalPrice;
//         totalDebt += balance.remainingBalance;
//         if (balance.isFullyPaid) fullyPaidDevices++;
//       } catch (error) {
//         // Skip devices without pricing
//       }
//     }

//     // Get unlock codes stats
//     const totalUnlockCodes = await prisma.unlock_codes.count();
//     const usedUnlockCodes = await prisma.unlock_codes.count({
//       where: { is_used: true }
//     });
//     const permanentUnlockCodes = await prisma.unlock_codes.count({
//       where: { code_type: 'permanent' }
//     });

//     return {
//       totalPayments,
//       completedPayments,
//       pendingPayments,
//       failedPayments,
//       totalRevenue,
//       totalExpectedRevenue,
//       totalDebt,
//       totalDevices: devices.length,
//       fullyPaidDevices,
//       devicesWithDebt: devices.length - fullyPaidDevices,
//       averagePayment: totalPayments > 0 ? totalRevenue / completedPayments : 0,
//       unlockCodes: {
//         total: totalUnlockCodes,
//         used: usedUnlockCodes,
//         unused: totalUnlockCodes - usedUnlockCodes,
//         permanent: permanentUnlockCodes,
//       }
//     };
//   },

//   // 🔥 GET DEVICES BY PAYMENT STATUS
//   async getDevicesByPaymentStatus() {
//     const devices = await prisma.devices.findMany();
    
//     const fullyPaid: any[] = [];
//     const partiallyPaid: any[] = [];
//     const notPaid: any[] = [];
//     const errors: any[] = [];

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
        
//         if (balance.isFullyPaid) {
//           fullyPaid.push({ device, balance });
//         } else if (balance.totalPaid > 0) {
//           partiallyPaid.push({ device, balance });
//         } else {
//           notPaid.push({ device, balance });
//         }
//       } catch (error: any) {
//         errors.push({ androidId: device.android_id, error: error.message });
//       }
//     }

//     return {
//       fullyPaid,
//       partiallyPaid,
//       notPaid,
//       errors,
//       summary: {
//         totalDevices: devices.length,
//         fullyPaidCount: fullyPaid.length,
//         partiallyPaidCount: partiallyPaid.length,
//         notPaidCount: notPaid.length,
//         errorsCount: errors.length,
//       }
//     };
//   }
// };











// // services/paymentService.ts
// import { PrismaClient } from '../generated/prisma/index.js';
// import { 
//   CreatePaymentInput, 
//   UpdatePaymentInput,
//   CreatePaymentPlanInput,
//   UpdatePaymentPlanInput,
//   CreatePaymentMethodInput,
//   UpdatePaymentMethodInput
// } from '../schema/paymentSchema.js';
// import { devicesService } from './devicesService.js';
// import { androidVersionPricingService } from './appSettingsService.js';
// import crypto from 'crypto';

// const prisma = new PrismaClient();

// // Helper function to convert Decimal to number
// const toNumber = (value: any): number => {
//   if (typeof value === 'number') return value;
//   if (value && typeof value.toNumber === 'function') return value.toNumber();
//   return parseFloat(value?.toString() || '0');
// };

// // Helper function to generate ZESA-style token
// const generatePaymentToken = (androidId: string, amount: number): string => {
//   const timestamp = Date.now();
//   const hash = crypto.createHash('sha256')
//     .update(`${androidId}-${amount}-${timestamp}`)
//     .digest('hex')
//     .substring(0, 16)
//     .toUpperCase();
  
//   return hash.match(/.{1,4}/g)?.join('-') || hash;
// };

// export const paymentService = {
//   // Payment Methods
//   async createPaymentMethod(data: CreatePaymentMethodInput) {
//     return await prisma.payment_methods.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentMethods() {
//     return await prisma.payment_methods.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentMethodById(id: string) {
//     return await prisma.payment_methods.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentMethod(id: string, data: UpdatePaymentMethodInput) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data
//     });
//   },

//   async deletePaymentMethod(id: string) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data: { is_active: false }
//     });
//   },

//   // Payment Plans
//   async createPaymentPlan(data: CreatePaymentPlanInput) {
//     return await prisma.payment_plans.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentPlans() {
//     return await prisma.payment_plans.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentPlanById(id: string) {
//     return await prisma.payment_plans.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentPlan(id: string, data: UpdatePaymentPlanInput) {
//     return await prisma.payment_plans.update({
//       where: { id },
//       data
//     });
//   },

//   // GET DEVICE PRICE BASED ON ANDROID VERSION
//   async getDevicePrice(androidId: string) {
//     const device = await devicesService.getDeviceByAndroidId(androidId);
//     if (!device) {
//       throw new Error('Device not found');
//     }

//     const androidVersion = device.android_version ? parseInt(device.android_version) : 0;
//     const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
    
//     if (!pricing && androidVersion >= 11) {
//       throw new Error(`No pricing found for Android version ${androidVersion}`);
//     }

//     return {
//       device,
//       pricing: pricing ? {
//         version: androidVersion,
//         price: toNumber(pricing.price),
//         currency: pricing.currency,
//       } : null,
//     };
//   },

//   // CALCULATE DEVICE BALANCE AND DEBT
//   async calculateDeviceBalance(androidId: string) {
//     const { device, pricing } = await this.getDevicePrice(androidId);
    
//     if (!pricing) {
//       throw new Error('Cannot calculate balance - no pricing available');
//     }

//     const totalPrice = pricing.price;
//     const totalPaid = toNumber(device.amount_paid || 0);
//     const remainingBalance = totalPrice - totalPaid;
//     const isFullyPaid = remainingBalance <= 0;
//     const percentagePaid = (totalPaid / totalPrice) * 100;

//     return {
//       androidId,
//       deviceModel: device.device_model,
//       androidVersion: pricing.version,
//       totalPrice,
//       totalPaid,
//       remainingBalance: Math.max(0, remainingBalance),
//       isFullyPaid,
//       percentagePaid: Math.min(100, percentagePaid),
//       currency: pricing.currency,
//     };
//   },

//   // CALCULATE SESSION DAYS BASED ON PAYMENT
//   calculateSessionDays(amount: number): number {
//     const ratePerDay = 100 / 5; // $20 per day
//     const days = Math.floor(amount / ratePerDay);
//     return days;
//   },

//   // CREATE UNLOCK CODE FOR PAYMENT
//   async createUnlockCode(deviceId: string, sessionDays: number, codeType: 'temporary' | 'permanent' = 'temporary') {
//     const code = generatePaymentToken(deviceId, Date.now());
//     const expiresAt = new Date();
//     expiresAt.setDate(expiresAt.getDate() + sessionDays);

//     const unlockCode = await prisma.unlock_codes.create({
//       data: {
//         device_id: deviceId,
//         code: code,
//         code_type: codeType,
//         days_valid: sessionDays,
//         is_used: false,
//         expires_at: codeType === 'permanent' ? null : expiresAt,
//         created_at: new Date(),
//       }
//     });

//     return unlockCode;
//   },

//   // 🔥 FIRST PAYMENT WITH USER REGISTRATION
//   async createFirstPayment(data: {
//     android_id: string;
//     user_name: string;
//     user_gender: 'male' | 'female' | 'other';
//     user_date_of_birth: string | Date;
//     payment_amount: number;
//     payment_method_id: string;
//   }) {
//     // Get device and pricing
//     const { device, pricing } = await this.getDevicePrice(data.android_id);

//     if (!pricing) {
//       throw new Error('No pricing available for this device');
//     }

//     // Check if device already has user info
//     if (device.user_name) {
//       throw new Error('Device already has user information. Use regular payment endpoint.');
//     }

//     // Verify amount doesn't exceed device price
//     if (data.payment_amount > pricing.price) {
//       throw new Error(
//         `Payment amount ($${data.payment_amount}) exceeds device price ($${pricing.price})`
//       );
//     }

//     // Calculate age
//     const dob = new Date(data.user_date_of_birth);
//     const today = new Date();
//     let age = today.getFullYear() - dob.getFullYear();
//     const monthDiff = today.getMonth() - dob.getMonth();
//     if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
//       age--;
//     }

//     // Update device with user information
//     await devicesService.updateDevice(device.id!, {
//       user_name: data.user_name,
//       user_gender: data.user_gender,
//       user_date_of_birth: dob,
//       user_age: age,
//       device_price: pricing.price,
//       registered: true,
//       registered_at: new Date(),
//     });

//     // Calculate session days
//     const sessionDays = this.calculateSessionDays(data.payment_amount);

//     // Create payment
//     const payment = await prisma.payments.create({
//       data: {
//         android_id: data.android_id,
//         amount: data.payment_amount,
//         payment_method_id: data.payment_method_id,
//         transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//         session_days: sessionDays,
//         status: 'pending',
//         created_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     // Create unlock code
//     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//     return {
//       ...payment,
//       unlockCode: unlockCode.code,
//       sessionDays,
//       expiresAt: unlockCode.expires_at,
//       userRegistered: true,
//       remainingBalance: pricing.price - data.payment_amount,
//       message: `First payment created. User registered. Unlock code generated with ${sessionDays} days validity.`,
//     };
//   },

//   // CREATE REGULAR PAYMENT (After first payment)
//   async createPayment(data: CreatePaymentInput) {
//     const { device, pricing } = await this.getDevicePrice(data.android_id);

//     if (!pricing) {
//       throw new Error('No pricing available for this device');
//     }

//     // Check if user info exists
//     if (!device.user_name) {
//       throw new Error('Please complete user registration first. Use /payments/first-payment endpoint.');
//     }

//     // Calculate remaining balance
//     const balance = await this.calculateDeviceBalance(data.android_id);
//     if (data.amount > balance.remainingBalance) {
//       throw new Error(
//         `Payment amount ($${data.amount}) exceeds remaining balance ($${balance.remainingBalance})`
//       );
//     }

//     // Calculate session days
//     const sessionDays = this.calculateSessionDays(data.amount);

//     // Create payment
//     const payment = await prisma.payments.create({
//       data: {
//         ...data,
//         transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//         session_days: sessionDays,
//         created_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     // Create unlock code
//     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//     return {
//       ...payment,
//       unlockCode: unlockCode.code,
//       sessionDays,
//       expiresAt: unlockCode.expires_at,
//       remainingBalance: balance.remainingBalance - data.amount,
//       message: `Payment created. Unlock code generated with ${sessionDays} days validity.`,
//     };
//   },

//   async getPayments() {
//     return await prisma.payments.findMany({
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentById(id: string) {
//     return await prisma.payments.findUnique({
//       where: { id },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       }
//     });
//   },

//   async getPaymentsByAndroidId(androidId: string) {
//     return await prisma.payments.findMany({
//       where: { android_id: androidId },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async updatePayment(id: string, data: UpdatePaymentInput) {
//     return await prisma.payments.update({
//       where: { id },
//       data: {
//         ...data,
//         updated_at: new Date(),
//       }
//     });
//   },

//   // PROCESS PAYMENT WITH BALANCE TRACKING
//   async processPayment(id: string, status: 'completed' | 'failed') {
//     const payment = await prisma.payments.findUnique({ where: { id } });
//     if (!payment) {
//       throw new Error('Payment not found');
//     }

//     const updatedPayment = await prisma.payments.update({
//       where: { id },
//       data: {
//         status,
//         processed_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     if (status === 'completed') {
//       const device = await devicesService.getDeviceByAndroidId(payment.android_id);
//       if (device) {
//         const currentPaid = toNumber(device.amount_paid || 0);
//         const paymentAmount = toNumber(payment.amount);
//         const newAmountPaid = currentPaid + paymentAmount;

//         // Calculate new session days
//         const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
//         const currentDays = device.days_remaining || 0;
//         const totalDays = currentDays + sessionDays;

//         // Check if device is fully paid
//         const devicePrice = toNumber(device.device_price || 0);
//         const remainingBalance = devicePrice - newAmountPaid;
//         const isFullyPaid = remainingBalance <= 0;

//         // Update device
//         await devicesService.updateDevice(device.id!, {
//           amount_paid: newAmountPaid,
//           remaining_balance: Math.max(0, remainingBalance),
//           days_remaining: totalDays,
//           is_locked: false,
//           is_permanent_unlock: isFullyPaid,
//           updated_at: new Date(),
//         });

//         // Generate permanent unlock code if fully paid
//         if (isFullyPaid) {
//           const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
//           const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
//           return {
//             ...updatedPayment,
//             message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
//             permanentUnlockCode: permanentUnlockCode.code,
//             deviceToken: deviceToken.token,
//             tokenExpires: deviceToken.expires,
//             permanentUnlock: true,
//             remainingBalance: 0,
//           };
//         }

//         return {
//           ...updatedPayment,
//           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
//           sessionDays: totalDays,
//           remainingBalance: remainingBalance,
//         };
//       }
//     }

//     return updatedPayment;
//   },

//   // VERIFY UNLOCK CODE
//   async verifyUnlockCode(deviceId: string, code: string) {
//     const unlockCode = await prisma.unlock_codes.findFirst({
//       where: {
//         device_id: deviceId,
//         code: code,
//         is_used: false,
//       }
//     });

//     if (!unlockCode) {
//       return {
//         valid: false,
//         message: 'Invalid or already used unlock code',
//       };
//     }

//     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
//       if (new Date() > unlockCode.expires_at) {
//         return {
//           valid: false,
//           message: 'Unlock code has expired',
//         };
//       }
//     }

//     await prisma.unlock_codes.update({
//       where: { id: unlockCode.id },
//       data: {
//         is_used: true,
//         used_at: new Date(),
//       }
//     });

//     return {
//       valid: true,
//       message: 'Unlock code verified successfully',
//       codeType: unlockCode.code_type,
//       daysValid: unlockCode.days_valid,
//       expiresAt: unlockCode.expires_at,
//     };
//   },

//   // GET UNLOCK CODES FOR DEVICE
//   async getUnlockCodesByDeviceId(deviceId: string) {
//     return await prisma.unlock_codes.findMany({
//       where: { device_id: deviceId },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   // 🔥 ENHANCED PAYMENT STATISTICS
//   async getPaymentStatistics() {
//     const now = new Date();
//     const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

//     // Basic counts
//     const [
//       totalPayments,
//       completedPayments,
//       pendingPayments,
//       failedPayments,
//     ] = await Promise.all([
//       prisma.payments.count(),
//       prisma.payments.count({ where: { status: 'completed' } }),
//       prisma.payments.count({ where: { status: 'pending' } }),
//       prisma.payments.count({ where: { status: 'failed' } }),
//     ]);

//     // Revenue calculations
//     const totalRevenueResult = await prisma.payments.aggregate({
//       where: { status: 'completed' },
//       _sum: { amount: true }
//     });

//     const totalRevenue = totalRevenueResult._sum.amount 
//       ? toNumber(totalRevenueResult._sum.amount) 
//       : 0;

//     // Monthly revenue
//     const monthlyRevenueResult = await prisma.payments.aggregate({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfMonth }
//       },
//       _sum: { amount: true }
//     });

//     const monthlyRevenue = monthlyRevenueResult._sum.amount 
//       ? toNumber(monthlyRevenueResult._sum.amount) 
//       : 0;

//     // Daily revenue
//     const dailyRevenueResult = await prisma.payments.aggregate({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfDay }
//       },
//       _sum: { amount: true }
//     });

//     const dailyRevenue = dailyRevenueResult._sum.amount 
//       ? toNumber(dailyRevenueResult._sum.amount) 
//       : 0;

//     // Credits purchased today
//     const creditsPurchasedToday = await prisma.payments.count({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfDay }
//       }
//     });

//     // Credits purchased this month
//     const creditsPurchasedMonth = await prisma.payments.count({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfMonth }
//       }
//     });

//     // Get all devices for detailed calculations
//     const devices = await prisma.devices.findMany();
//     let totalExpectedRevenue = 0;
//     let totalDebt = 0;
//     let fullyPaidDevices = 0;
//     let totalRemainingBalance = 0;

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
//         totalExpectedRevenue += balance.totalPrice;
//         totalDebt += balance.remainingBalance;
//         totalRemainingBalance += balance.remainingBalance;
//         if (balance.isFullyPaid) fullyPaidDevices++;
//       } catch (error) {
//         // Skip devices without pricing
//       }
//     }

//     // Get active vs bought users
//     const totalDevices = devices.length;
//     const activeUsers = await prisma.devices.count({
//       where: { is_active: true }
//     });
//     const buyingUsers = await prisma.devices.count({
//       where: {
//         amount_paid: { gt: 0 }
//       }
//     });

//     // Calculate percentages
//     const activePercentage = totalDevices > 0 ? (activeUsers / totalDevices) * 100 : 0;
//     const buyingPercentage = totalDevices > 0 ? (buyingUsers / totalDevices) * 100 : 0;

//     // Get users who made payments
//     const uniquePayingUsers = await prisma.payments.groupBy({
//       by: ['android_id'],
//       where: { status: 'completed' }
//     });

//     // Calculate average payment
//     const averagePayment = completedPayments > 0 ? totalRevenue / completedPayments : 0;
//     const averagePaymentPerUser = uniquePayingUsers.length > 0 
//       ? totalRevenue / uniquePayingUsers.length 
//       : 0;

//     // Monthly average per user
//     const monthlyPaymentsPerUser = uniquePayingUsers.length > 0 
//       ? monthlyRevenue / uniquePayingUsers.length 
//       : 0;

//     // Unlock codes stats
//     const [totalUnlockCodes, usedUnlockCodes, permanentUnlockCodes] = await Promise.all([
//       prisma.unlock_codes.count(),
//       prisma.unlock_codes.count({ where: { is_used: true } }),
//       prisma.unlock_codes.count({ where: { code_type: 'permanent' } }),
//     ]);

//     // Get default rate (from pricing)
//     let defaultRate = 0;
//     try {
//       const pricing = await androidVersionPricingService.getPricingByVersion(11);
//       if (pricing) {
//         defaultRate = toNumber(pricing.price);
//       }
//     } catch (error) {
//       // Use fallback
//     }

//     return {
//       // Payment Counts
//       totalPayments,
//       completedPayments,
//       pendingPayments,
//       failedPayments,
      
//       // Revenue
//       totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//       monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
//       dailyRevenue: parseFloat(dailyRevenue.toFixed(2)),
//       totalExpectedRevenue: parseFloat(totalExpectedRevenue.toFixed(2)),
//       totalDebt: parseFloat(totalDebt.toFixed(2)),
//       totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
      
//       // Credits
//       creditsPurchasedToday,
//       creditsPurchasedMonth,
//       totalCreditsPurchased: completedPayments,
      
//       // Averages
//       averagePayment: parseFloat(averagePayment.toFixed(2)),
//       averagePaymentPerUser: parseFloat(averagePaymentPerUser.toFixed(2)),
//       monthlyAveragePerUser: parseFloat(monthlyPaymentsPerUser.toFixed(2)),
      
//       // Users
//       totalDevices,
//       totalUsers: totalDevices,
//       activeUsers,
//       buyingUsers,
//       fullyPaidDevices,
//       devicesWithDebt: totalDevices - fullyPaidDevices,
//       uniquePayingUsers: uniquePayingUsers.length,
      
//       // Percentages
//       activePercentage: parseFloat(activePercentage.toFixed(2)),
//       buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
      
//       // Unlock Codes
//       unlockCodes: {
//         total: totalUnlockCodes,
//         used: usedUnlockCodes,
//         unused: totalUnlockCodes - usedUnlockCodes,
//         permanent: permanentUnlockCodes,
//       },
      
//       // Rates
//       defaultRate: parseFloat(defaultRate.toFixed(2)),
//       ratePerDay: 20, // $20 per day based on your formula
//     };
//   },

//   // GET DEVICES BY PAYMENT STATUS
//   async getDevicesByPaymentStatus() {
//     const devices = await prisma.devices.findMany();
    
//     const fullyPaid: any[] = [];
//     const partiallyPaid: any[] = [];
//     const notPaid: any[] = [];
//     const errors: any[] = [];

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
        
//         if (balance.isFullyPaid) {
//           fullyPaid.push({ device, balance });
//         } else if (balance.totalPaid > 0) {
//           partiallyPaid.push({ device, balance });
//         } else {
//           notPaid.push({ device, balance });
//         }
//       } catch (error: any) {
//         errors.push({ androidId: device.android_id, error: error.message });
//       }
//     }

//     return {
//       fullyPaid,
//       partiallyPaid,
//       notPaid,
//       errors,
//       summary: {
//         totalDevices: devices.length,
//         fullyPaidCount: fullyPaid.length,
//         partiallyPaidCount: partiallyPaid.length,
//         notPaidCount: notPaid.length,
//         errorsCount: errors.length,
//       }
//     };
//   }
// };











// // services/paymentService.ts - FIXED VERSION
// import { PrismaClient } from '../generated/prisma/index.js';
// import { devicesService } from './devicesService.js';
// import { androidVersionPricingService } from './appSettingsService.js';
// import crypto from 'crypto';

// const prisma = new PrismaClient();

// const toNumber = (value: any): number => {
//   if (typeof value === 'number') return value;
//   if (value && typeof value.toNumber === 'function') return value.toNumber();
//   return parseFloat(value?.toString() || '0');
// };

// const generatePaymentToken = (androidId: string, amount: number): string => {
//   const timestamp = Date.now();
//   const hash = crypto.createHash('sha256')
//     .update(`${androidId}-${amount}-${timestamp}`)
//     .digest('hex')
//     .substring(0, 16)
//     .toUpperCase();
  
//   return hash.match(/.{1,4}/g)?.join('-') || hash;
// };

// export const paymentService = {
//   // Payment Methods
//   async createPaymentMethod(data: any) {
//     return await prisma.payment_methods.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentMethods() {
//     return await prisma.payment_methods.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentMethodById(id: string) {
//     return await prisma.payment_methods.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentMethod(id: string, data: any) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data
//     });
//   },

//   async deletePaymentMethod(id: string) {
//     return await prisma.payment_methods.update({
//       where: { id },
//       data: { is_active: false }
//     });
//   },

//   // Payment Plans
//   async createPaymentPlan(data: any) {
//     return await prisma.payment_plans.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//       }
//     });
//   },

//   async getPaymentPlans() {
//     return await prisma.payment_plans.findMany({
//       where: { is_active: true }
//     });
//   },

//   async getPaymentPlanById(id: string) {
//     return await prisma.payment_plans.findUnique({
//       where: { id }
//     });
//   },

//   async updatePaymentPlan(id: string, data: any) {
//     return await prisma.payment_plans.update({
//       where: { id },
//       data
//     });
//   },

//   async getDevicePrice(androidId: string) {
//     const device = await devicesService.getDeviceByAndroidId(androidId);
//     if (!device) {
//       throw new Error('Device not found');
//     }

//     const androidVersion = device.android_version ? parseInt(device.android_version) : 0;
//     const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
    
//     if (!pricing && androidVersion >= 11) {
//       throw new Error(`No pricing found for Android version ${androidVersion}`);
//     }

//     return {
//       device,
//       pricing: pricing ? {
//         version: androidVersion,
//         price: toNumber(pricing.price),
//         currency: pricing.currency,
//       } : null,
//     };
//   },

//   async calculateDeviceBalance(androidId: string) {
//     const { device, pricing } = await this.getDevicePrice(androidId);
    
//     if (!pricing) {
//       throw new Error('Cannot calculate balance - no pricing available');
//     }

//     const totalPrice = pricing.price;
//     const totalPaid = toNumber(device.amount_paid || 0);
//     const remainingBalance = totalPrice - totalPaid;
//     const isFullyPaid = remainingBalance <= 0;
//     const percentagePaid = (totalPaid / totalPrice) * 100;

//     return {
//       androidId,
//       deviceModel: device.device_model,
//       androidVersion: pricing.version,
//       totalPrice,
//       totalPaid,
//       remainingBalance: Math.max(0, remainingBalance),
//       isFullyPaid,
//       percentagePaid: Math.min(100, percentagePaid),
//       currency: pricing.currency,
//     };
//   },

//   calculateSessionDays(amount: number): number {
//     const ratePerDay = 20; // $20 per day
//     const days = Math.floor(amount / ratePerDay);
//     return days;
//   },

//   async createUnlockCode(deviceId: string, sessionDays: number, codeType: 'temporary' | 'permanent' = 'temporary') {
//     const code = generatePaymentToken(deviceId, Date.now());
//     const expiresAt = new Date();
//     expiresAt.setDate(expiresAt.getDate() + sessionDays);

//     const unlockCode = await prisma.unlock_codes.create({
//       data: {
//         device_id: deviceId,
//         code: code,
//         code_type: codeType,
//         days_valid: sessionDays,
//         is_used: false,
//         expires_at: codeType === 'permanent' ? null : expiresAt,
//         created_at: new Date(),
//       }
//     });

//     return unlockCode;
//   },

//   // 🔥 UNIFIED PAYMENT - Auto-detects if first payment or regular payment
//   async createPayment(data: {
//     android_id: string;
//     payment_amount: number;
//     payment_method_id: string;
//     // Optional user info (required for first payment)
//     user_name?: string;
//     user_gender?: 'male' | 'female' | 'other';
//     user_date_of_birth?: string | Date;
//     user_phone?: string;
//     user_id?: string;
//   }) {
//     // Get device and pricing
//     const { device, pricing } = await this.getDevicePrice(data.android_id);

//     if (!pricing) {
//       throw new Error('No pricing available for this device');
//     }

//     // 🔥 CHECK IF THIS IS FIRST PAYMENT
//     const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

//     if (isFirstPayment) {
//       // Validate required user fields for first payment
//       if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
//         throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
//       }

//       // Calculate age
//       const dob = new Date(data.user_date_of_birth);
//       const today = new Date();
//       let age = today.getFullYear() - dob.getFullYear();
//       const monthDiff = today.getMonth() - dob.getMonth();
//       if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
//         age--;
//       }

//       // Update device with user information
//       await devicesService.updateDevice(device.id!, {
//         user_name: data.user_name,
//         user_gender: data.user_gender,
//         user_date_of_birth: dob,
//         user_age: age,
//         user_phone: data.user_phone,
//         user_id: data.user_id,
//         device_price: pricing.price,
//         registered: true,
//         registered_at: new Date(),
//       });
//     }

//     // Verify amount doesn't exceed remaining balance
//     const currentPaid = toNumber(device.amount_paid || 0);
//     const remainingBalance = pricing.price - currentPaid;
    
//     if (data.payment_amount > remainingBalance) {
//       throw new Error(
//         `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
//       );
//     }

//     // Calculate session days
//     const sessionDays = this.calculateSessionDays(data.payment_amount);

//     // Create payment
//     const payment = await prisma.payments.create({
//       data: {
//         android_id: data.android_id,
//         amount: data.payment_amount,
//         payment_method_id: data.payment_method_id,
//         transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//         session_days: sessionDays,
//         status: 'pending',
//         created_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     // Create unlock code
//     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//     return {
//       ...payment,
//       unlockCode: unlockCode.code,
//       sessionDays,
//       expiresAt: unlockCode.expires_at,
//       isFirstPayment,
//       userRegistered: isFirstPayment,
//       remainingBalance: remainingBalance - data.payment_amount,
//       message: isFirstPayment 
//         ? `First payment created. User registered. Unlock code generated with ${sessionDays} days validity.`
//         : `Payment created. Unlock code generated with ${sessionDays} days validity.`,
//     };
//   },


   


//   async getPayments() {
//     return await prisma.payments.findMany({
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentById(id: string) {
//     return await prisma.payments.findUnique({
//       where: { id },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       }
//     });
//   },

//   async getPaymentsByAndroidId(androidId: string) {
//     return await prisma.payments.findMany({
//       where: { android_id: androidId },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true,
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async updatePayment(id: string, data: any) {
//     return await prisma.payments.update({
//       where: { id },
//       data: {
//         ...data,
//         updated_at: new Date(),
//       }
//     });
//   },

//   async processPayment(id: string, status: 'completed' | 'failed') {
//     const payment = await prisma.payments.findUnique({ where: { id } });
//     if (!payment) {
//       throw new Error('Payment not found');
//     }

//     const updatedPayment = await prisma.payments.update({
//       where: { id },
//       data: {
//         status,
//         processed_at: new Date(),
//         updated_at: new Date(),
//       }
//     });

//     if (status === 'completed') {
//       const device = await devicesService.getDeviceByAndroidId(payment.android_id);
//       if (device) {
//         const currentPaid = toNumber(device.amount_paid || 0);
//         const paymentAmount = toNumber(payment.amount);
//         const newAmountPaid = currentPaid + paymentAmount;

//         const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
//         const currentDays = device.days_remaining || 0;
//         const totalDays = currentDays + sessionDays;

//         const devicePrice = toNumber(device.device_price || 0);
//         const remainingBalance = devicePrice - newAmountPaid;
//         const isFullyPaid = remainingBalance <= 0;

//         await devicesService.updateDevice(device.id!, {
//           amount_paid: newAmountPaid,
//           remaining_balance: Math.max(0, remainingBalance),
//           days_remaining: totalDays,
//           is_locked: false,
//           is_permanent_unlock: isFullyPaid,
//           updated_at: new Date(),
//         });

//         if (isFullyPaid) {
//           const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
//           const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
//           return {
//             ...updatedPayment,
//             message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
//             permanentUnlockCode: permanentUnlockCode.code,
//             deviceToken: deviceToken.token,
//             tokenExpires: deviceToken.expires,
//             permanentUnlock: true,
//             remainingBalance: 0,
//           };
//         }

//         return {
//           ...updatedPayment,
//           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
//           sessionDays: totalDays,
//           remainingBalance: remainingBalance,
//         };
//       }
//     }

//     return updatedPayment;
//   },

//   async verifyUnlockCode(deviceId: string, code: string) {
//     const unlockCode = await prisma.unlock_codes.findFirst({
//       where: {
//         device_id: deviceId,
//         code: code,
//         is_used: false,
//       }
//     });

//     if (!unlockCode) {
//       return {
//         valid: false,
//         message: 'Invalid or already used unlock code',
//       };
//     }

//     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
//       if (new Date() > unlockCode.expires_at) {
//         return {
//           valid: false,
//           message: 'Unlock code has expired',
//         };
//       }
//     }

//     await prisma.unlock_codes.update({
//       where: { id: unlockCode.id },
//       data: {
//         is_used: true,
//         used_at: new Date(),
//       }
//     });

//     return {
//       valid: true,
//       message: 'Unlock code verified successfully',
//       codeType: unlockCode.code_type,
//       daysValid: unlockCode.days_valid,
//       expiresAt: unlockCode.expires_at,
//     };
//   },

//   async getUnlockCodesByDeviceId(deviceId: string) {
//     return await prisma.unlock_codes.findMany({
//       where: { device_id: deviceId },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentStatistics() {
//     const now = new Date();
//     const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

//     const [
//       totalPayments,
//       completedPayments,
//       pendingPayments,
//       failedPayments,
//     ] = await Promise.all([
//       prisma.payments.count(),
//       prisma.payments.count({ where: { status: 'completed' } }),
//       prisma.payments.count({ where: { status: 'pending' } }),
//       prisma.payments.count({ where: { status: 'failed' } }),
//     ]);

//     const totalRevenueResult = await prisma.payments.aggregate({
//       where: { status: 'completed' },
//       _sum: { amount: true }
//     });

//     const totalRevenue = totalRevenueResult._sum.amount 
//       ? toNumber(totalRevenueResult._sum.amount) 
//       : 0;

//     const monthlyRevenueResult = await prisma.payments.aggregate({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfMonth }
//       },
//       _sum: { amount: true }
//     });

//     const monthlyRevenue = monthlyRevenueResult._sum.amount 
//       ? toNumber(monthlyRevenueResult._sum.amount) 
//       : 0;

//     const dailyRevenueResult = await prisma.payments.aggregate({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfDay }
//       },
//       _sum: { amount: true }
//     });

//     const dailyRevenue = dailyRevenueResult._sum.amount 
//       ? toNumber(dailyRevenueResult._sum.amount) 
//       : 0;

//     const creditsPurchasedToday = await prisma.payments.count({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfDay }
//       }
//     });

//     const creditsPurchasedMonth = await prisma.payments.count({
//       where: {
//         status: 'completed',
//         created_at: { gte: startOfMonth }
//       }
//     });

//     const devices = await prisma.devices.findMany();
//     let totalExpectedRevenue = 0;
//     let totalDebt = 0;
//     let fullyPaidDevices = 0;
//     let totalRemainingBalance = 0;

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
//         totalExpectedRevenue += balance.totalPrice;
//         totalDebt += balance.remainingBalance;
//         totalRemainingBalance += balance.remainingBalance;
//         if (balance.isFullyPaid) fullyPaidDevices++;
//       } catch (error) {
//         // Skip devices without pricing
//       }
//     }

//     const totalDevices = devices.length;
//     const activeUsers = await prisma.devices.count({
//       where: { is_active: true }
//     });
//     const buyingUsers = await prisma.devices.count({
//       where: {
//         amount_paid: { gt: 0 }
//       }
//     });

//     const activePercentage = totalDevices > 0 ? (activeUsers / totalDevices) * 100 : 0;
//     const buyingPercentage = totalDevices > 0 ? (buyingUsers / totalDevices) * 100 : 0;

//     const uniquePayingUsers = await prisma.payments.groupBy({
//       by: ['android_id'],
//       where: { status: 'completed' }
//     });

//     const averagePayment = completedPayments > 0 ? totalRevenue / completedPayments : 0;
//     const averagePaymentPerUser = uniquePayingUsers.length > 0 
//       ? totalRevenue / uniquePayingUsers.length 
//       : 0;

//     const monthlyPaymentsPerUser = uniquePayingUsers.length > 0 
//       ? monthlyRevenue / uniquePayingUsers.length 
//       : 0;

//     const [totalUnlockCodes, usedUnlockCodes, permanentUnlockCodes] = await Promise.all([
//       prisma.unlock_codes.count(),
//       prisma.unlock_codes.count({ where: { is_used: true } }),
//       prisma.unlock_codes.count({ where: { code_type: 'permanent' } }),
//     ]);

//     let defaultRate = 0;
//     try {
//       const pricing = await androidVersionPricingService.getPricingByVersion(11);
//       if (pricing) {
//         defaultRate = toNumber(pricing.price);
//       }
//     } catch (error) {
//       // Use fallback
//     }

//     return {
//       totalPayments,
//       completedPayments,
//       pendingPayments,
//       failedPayments,
//       totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//       monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
//       dailyRevenue: parseFloat(dailyRevenue.toFixed(2)),
//       totalExpectedRevenue: parseFloat(totalExpectedRevenue.toFixed(2)),
//       totalDebt: parseFloat(totalDebt.toFixed(2)),
//       totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
//       creditsPurchasedToday,
//       creditsPurchasedMonth,
//       totalCreditsPurchased: completedPayments,
//       averagePayment: parseFloat(averagePayment.toFixed(2)),
//       averagePaymentPerUser: parseFloat(averagePaymentPerUser.toFixed(2)),
//       monthlyAveragePerUser: parseFloat(monthlyPaymentsPerUser.toFixed(2)),
//       totalDevices,
//       totalUsers: totalDevices,
//       activeUsers,
//       buyingUsers,
//       fullyPaidDevices,
//       devicesWithDebt: totalDevices - fullyPaidDevices,
//       uniquePayingUsers: uniquePayingUsers.length,
//       activePercentage: parseFloat(activePercentage.toFixed(2)),
//       buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
//       unlockCodes: {
//         total: totalUnlockCodes,
//         used: usedUnlockCodes,
//         unused: totalUnlockCodes - usedUnlockCodes,
//         permanent: permanentUnlockCodes,
//       },
//       defaultRate: parseFloat(defaultRate.toFixed(2)),
//       ratePerDay: 20,
//     };
//   },

//   async getDevicesByPaymentStatus() {
//     const devices = await prisma.devices.findMany();
    
//     const fullyPaid: any[] = [];
//     const partiallyPaid: any[] = [];
//     const notPaid: any[] = [];
//     const errors: any[] = [];

//     for (const device of devices) {
//       try {
//         const balance = await this.calculateDeviceBalance(device.android_id!);
        
//         if (balance.isFullyPaid) {
//           fullyPaid.push({ device, balance });
//         } else if (balance.totalPaid > 0) {
//           partiallyPaid.push({ device, balance });
//         } else {
//           notPaid.push({ device, balance });
//         }
//       } catch (error: any) {
//         errors.push({ androidId: device.android_id, error: error.message });
//       }
//     }

//     return {
//       fullyPaid,
//       partiallyPaid,
//       notPaid,
//       errors,
//       summary: {
//         totalDevices: devices.length,
//         fullyPaidCount: fullyPaid.length,
//         partiallyPaidCount: partiallyPaid.length,
//         notPaidCount: notPaid.length,
//         errorsCount: errors.length,
//       }
//     };
//   }
// };















// // // services/paymentService.ts - FIXED VERSION
// // import { PrismaClient } from '../generated/prisma/index.js';
// // import { devicesService } from './devicesService.js';
// // import { androidVersionPricingService } from './appSettingsService.js';
// // import crypto from 'crypto';

// // const prisma = new PrismaClient();

// // const toNumber = (value: any): number => {
// //   if (typeof value === 'number') return value;
// //   if (value && typeof value.toNumber === 'function') return value.toNumber();
// //   return parseFloat(value?.toString() || '0');
// // };

// // const generatePaymentToken = (androidId: string, amount: number): string => {
// //   const timestamp = Date.now();
// //   const hash = crypto.createHash('sha256')
// //     .update(`${androidId}-${amount}-${timestamp}`)
// //     .digest('hex')
// //     .substring(0, 16)
// //     .toUpperCase();
  
// //   return hash.match(/.{1,4}/g)?.join('-') || hash;
// // };

// // export const paymentService = {
// //   // Payment Methods
// //   async createPaymentMethod(data: any) {
// //     return await prisma.payment_methods.create({
// //       data: {
// //         ...data,
// //         created_at: new Date()
// //       }
// //     });
// //   },

// //   async getPaymentMethods() {
// //     return await prisma.payment_methods.findMany({
// //       where: { is_active: true }
// //     });
// //   },

// //   async getPaymentMethodById(id: string) {
// //     return await prisma.payment_methods.findUnique({
// //       where: { id }
// //     });
// //   },

// //   async updatePaymentMethod(id: string, data: any) {
// //     return await prisma.payment_methods.update({
// //       where: { id },
// //       data
// //     });
// //   },

// //   async deletePaymentMethod(id: string) {
// //     return await prisma.payment_methods.update({
// //       where: { id },
// //       data: { is_active: false }
// //     });
// //   },

// //   // Payment Plans
// //   async createPaymentPlan(data: any) {
// //     return await prisma.payment_plans.create({
// //       data: {
// //         ...data,
// //         created_at: new Date()
// //       }
// //     });
// //   },

// //   async getPaymentPlans() {
// //     return await prisma.payment_plans.findMany({
// //       where: { is_active: true }
// //     });
// //   },

// //   async getPaymentPlanById(id: string) {
// //     return await prisma.payment_plans.findUnique({
// //       where: { id }
// //     });
// //   },

// //   async updatePaymentPlan(id: string, data: any) {
// //     return await prisma.payment_plans.update({
// //       where: { id },
// //       data
// //     });
// //   },

// //   async getDevicePrice(androidId: string) {
// //     const device = await devicesService.getDeviceByAndroidId(androidId);
// //     if (!device) {
// //       throw new Error('Device not found');
// //     }

// //     const androidVersion = device.android_version ? parseInt(device.android_version) : 0;
// //     const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
    
// //     if (!pricing && androidVersion >= 11) {
// //       throw new Error(`No pricing found for Android version ${androidVersion}`);
// //     }

// //     return {
// //       device,
// //       pricing: pricing ? {
// //         version: androidVersion,
// //         price: toNumber(pricing.price),
// //         currency: pricing.currency
// //       } : null
// //     };
// //   },

// //   async calculateDeviceBalance(androidId: string) {
// //     const { device, pricing } = await this.getDevicePrice(androidId);
    
// //     if (!pricing) {
// //       throw new Error('Cannot calculate balance - no pricing available');
// //     }

// //     const totalPrice = pricing.price;
// //     const totalPaid = toNumber(device.amount_paid || 0);
// //     const remainingBalance = totalPrice - totalPaid;
// //     const isFullyPaid = remainingBalance <= 0;
// //     const percentagePaid = (totalPaid / totalPrice) * 100;

// //     return {
// //       androidId,
// //       deviceModel: device.device_model,
// //       androidVersion: pricing.version,
// //       totalPrice,
// //       totalPaid,
// //       remainingBalance: Math.max(0, remainingBalance),
// //       isFullyPaid,
// //       percentagePaid: Math.min(100, percentagePaid),
// //       currency: pricing.currency
// //     };
// //   },

// //   calculateSessionDays(amount: number): number {
// //     const ratePerDay = 20;
// //     const days = Math.floor(amount / ratePerDay);
// //     return days;
// //   },

// //   async createUnlockCode(deviceId: string, sessionDays: number, codeType: 'temporary' | 'permanent' = 'temporary') {
// //     const code = generatePaymentToken(deviceId, Date.now());
// //     const expiresAt = new Date();
// //     expiresAt.setDate(expiresAt.getDate() + sessionDays);

// //     const unlockCode = await prisma.unlock_codes.create({
// //       data: {
// //         device_id: deviceId,
// //         code: code,
// //         code_type: codeType,
// //         days_valid: sessionDays,
// //         is_used: false,
// //         expires_at: codeType === 'permanent' ? null : expiresAt,
// //         created_at: new Date()
// //       }
// //     });

// //     return unlockCode;
// //   },

// //   async createPayment(data: {
// //     android_id: string;
// //     payment_amount: number;
// //     payment_method_id?: string;
// //     user_name?: string;
// //     user_gender?: 'male' | 'female' | 'other';
// //     user_date_of_birth?: string | Date;
// //     user_phone?: string;
// //     user_id?: string;
// //   }) {
// //     const { device, pricing } = await this.getDevicePrice(data.android_id);
    
// //     if (!pricing) {
// //       throw new Error('No pricing available for this device');
// //     }

// //     let paymentMethodId = data.payment_method_id;
// //     if (!paymentMethodId) {
// //       let defaultMethod = await prisma.payment_methods.findFirst({
// //         where: { 
// //           name: 'Cash',
// //           is_active: true 
// //         }
// //       });
      
// //       if (!defaultMethod) {
// //         defaultMethod = await prisma.payment_methods.create({
// //           data: {
// //             name: 'Cash',
// //             type: 'cash',
// //             description: 'Default cash payment method',
// //             is_active: true,
// //             created_at: new Date()
// //           }
// //         });
// //       }
      
// //       paymentMethodId = defaultMethod.id;
// //     }

// //     const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

// //     if (isFirstPayment) {
// //       if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
// //         throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
// //       }

// //       const dob = new Date(data.user_date_of_birth);
// //       const today = new Date();
// //       let age = today.getFullYear() - dob.getFullYear();
// //       const monthDiff = today.getMonth() - dob.getMonth();
// //       if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
// //         age--;
// //       }

// //       await devicesService.updateDevice(device.id!, {
// //         user_name: data.user_name,
// //         user_gender: data.user_gender,
// //         user_date_of_birth: dob,
// //         user_age: age,
// //         user_phone: data.user_phone,
// //         user_id: data.user_id,
// //         device_price: pricing.price,
// //         registered: true,
// //         registered_at: new Date()
// //       });
// //     }

// //     const currentPaid = toNumber(device.amount_paid || 0);
// //     const remainingBalance = pricing.price - currentPaid;
    
// //     if (data.payment_amount > remainingBalance) {
// //       throw new Error(
// //         `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
// //       );
// //     }

// //     const sessionDays = this.calculateSessionDays(data.payment_amount);

// //     const payment = await prisma.payments.create({
// //       data: {
// //         android_id: data.android_id,
// //         amount: data.payment_amount,
// //         payment_method_id: paymentMethodId,
// //         transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
// //         session_days: sessionDays,
// //         status: 'pending',
// //         created_at: new Date(),
// //         updated_at: new Date()
// //       }
// //     });

// //     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

// //     return {
// //       ...payment,
// //       unlockCode: unlockCode.code,
// //       sessionDays,
// //       expiresAt: unlockCode.expires_at,
// //       isFirstPayment,
// //       userRegistered: isFirstPayment,
// //       remainingBalance: remainingBalance - data.payment_amount,
// //       message: isFirstPayment 
// //         ? `First payment created. User registered. Unlock code generated with ${sessionDays} days validity.`
// //         : `Payment created. Unlock code generated with ${sessionDays} days validity.`
// //     };
// //   },

// //   async getPayments() {
// //     return await prisma.payments.findMany({
// //       include: {
// //         payment_methods_payments_payment_method_idTopayment_methods: true,
// //         payment_plans: true
// //       },
// //       orderBy: { created_at: 'desc' }
// //     });
// //   },

// //   async getPaymentById(id: string) {
// //     return await prisma.payments.findUnique({
// //       where: { id },
// //       include: {
// //         payment_methods_payments_payment_method_idTopayment_methods: true,
// //         payment_plans: true
// //       }
// //     });
// //   },

// //   async getPaymentsByAndroidId(androidId: string) {
// //     return await prisma.payments.findMany({
// //       where: { android_id: androidId },
// //       include: {
// //         payment_methods_payments_payment_method_idTopayment_methods: true,
// //         payment_plans: true
// //       },
// //       orderBy: { created_at: 'desc' }
// //     });
// //   },

// //   async updatePayment(id: string, data: any) {
// //     return await prisma.payments.update({
// //       where: { id },
// //       data: {
// //         ...data,
// //         updated_at: new Date()
// //       }
// //     });
// //   },

// //   async processPayment(id: string, status: 'completed' | 'failed') {
// //     const payment = await prisma.payments.findUnique({ where: { id } });
// //     if (!payment) {
// //       throw new Error('Payment not found');
// //     }

// //     const updatedPayment = await prisma.payments.update({
// //       where: { id },
// //       data: {
// //         status,
// //         processed_at: new Date(),
// //         updated_at: new Date()
// //       }
// //     });

// //     if (status === 'completed') {
// //       const device = await devicesService.getDeviceByAndroidId(payment.android_id);
// //       if (device) {
// //         const currentPaid = toNumber(device.amount_paid || 0);
// //         const paymentAmount = toNumber(payment.amount);
// //         const newAmountPaid = currentPaid + paymentAmount;

// //         const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
// //         const currentDays = device.days_remaining || 0;
// //         const totalDays = currentDays + sessionDays;

// //         const devicePrice = toNumber(device.device_price || 0);
// //         const remainingBalance = devicePrice - newAmountPaid;
// //         const isFullyPaid = remainingBalance <= 0;

// //         await devicesService.updateDevice(device.id!, {
// //           amount_paid: newAmountPaid,
// //           remaining_balance: Math.max(0, remainingBalance),
// //           days_remaining: totalDays,
// //           is_locked: false,
// //           is_permanent_unlock: isFullyPaid,
// //           updated_at: new Date()
// //         });

// //         if (isFullyPaid) {
// //           const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
// //           const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
// //           return {
// //             ...updatedPayment,
// //             message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
// //             permanentUnlockCode: permanentUnlockCode.code,
// //             deviceToken: deviceToken.token,
// //             tokenExpires: deviceToken.expires,
// //             permanentUnlock: true,
// //             remainingBalance: 0
// //           };
// //         }

// //         return {
// //           ...updatedPayment,
// //           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
// //           sessionDays: totalDays,
// //           remainingBalance: remainingBalance
// //         };
// //       }
// //     }

// //     return updatedPayment;
// //   },

// //   async verifyUnlockCode(deviceId: string, code: string) {
// //     const unlockCode = await prisma.unlock_codes.findFirst({
// //       where: {
// //         device_id: deviceId,
// //         code: code,
// //         is_used: false
// //       }
// //     });

// //     if (!unlockCode) {
// //       return {
// //         valid: false,
// //         message: 'Invalid or already used unlock code'
// //       };
// //     }

// //     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
// //       if (new Date() > unlockCode.expires_at) {
// //         return {
// //           valid: false,
// //           message: 'Unlock code has expired'
// //         };
// //       }
// //     }

// //     await prisma.unlock_codes.update({
// //       where: { id: unlockCode.id },
// //       data: {
// //         is_used: true,
// //         used_at: new Date()
// //       }
// //     });

// //     return {
// //       valid: true,
// //       message: 'Unlock code verified successfully',
// //       codeType: unlockCode.code_type,
// //       daysValid: unlockCode.days_valid,
// //       expiresAt: unlockCode.expires_at
// //     };
// //   },

// //   async getUnlockCodesByDeviceId(deviceId: string) {
// //     return await prisma.unlock_codes.findMany({
// //       where: { device_id: deviceId },
// //       orderBy: { created_at: 'desc' }
// //     });
// //   },

// //   async getPaymentStatistics() {
// //     const now = new Date();
// //     const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
// //     const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// //     const [
// //       totalPayments,
// //       completedPayments,
// //       pendingPayments,
// //       failedPayments
// //     ] = await Promise.all([
// //       prisma.payments.count(),
// //       prisma.payments.count({ where: { status: 'completed' } }),
// //       prisma.payments.count({ where: { status: 'pending' } }),
// //       prisma.payments.count({ where: { status: 'failed' } })
// //     ]);

// //     const totalRevenueResult = await prisma.payments.aggregate({
// //       where: { status: 'completed' },
// //       _sum: { amount: true }
// //     });

// //     const totalRevenue = totalRevenueResult._sum.amount 
// //       ? toNumber(totalRevenueResult._sum.amount) 
// //       : 0;

// //     const monthlyRevenueResult = await prisma.payments.aggregate({
// //       where: {
// //         status: 'completed',
// //         created_at: { gte: startOfMonth }
// //       },
// //       _sum: { amount: true }
// //     });

// //     const monthlyRevenue = monthlyRevenueResult._sum.amount 
// //       ? toNumber(monthlyRevenueResult._sum.amount) 
// //       : 0;

// //     const dailyRevenueResult = await prisma.payments.aggregate({
// //       where: {
// //         status: 'completed',
// //         created_at: { gte: startOfDay }
// //       },
// //       _sum: { amount: true }
// //     });

// //     const dailyRevenue = dailyRevenueResult._sum.amount 
// //       ? toNumber(dailyRevenueResult._sum.amount) 
// //       : 0;

// //     const creditsPurchasedToday = await prisma.payments.count({
// //       where: {
// //         status: 'completed',
// //         created_at: { gte: startOfDay }
// //       }
// //     });

// //     const creditsPurchasedMonth = await prisma.payments.count({
// //       where: {
// //         status: 'completed',
// //         created_at: { gte: startOfMonth }
// //       }
// //     });

// //     const devices = await prisma.devices.findMany();
// //     let totalExpectedRevenue = 0;
// //     let totalDebt = 0;
// //     let fullyPaidDevices = 0;
// //     let totalRemainingBalance = 0;

// //     for (const device of devices) {
// //       try {
// //         const balance = await this.calculateDeviceBalance(device.android_id!);
// //         totalExpectedRevenue += balance.totalPrice;
// //         totalDebt += balance.remainingBalance;
// //         totalRemainingBalance += balance.remainingBalance;
// //         if (balance.isFullyPaid) fullyPaidDevices++;
// //       } catch (error) {
// //         // Skip devices without pricing
// //       }
// //     }

// //     const totalDevices = devices.length;
// //     const activeUsers = await prisma.devices.count({
// //       where: { is_active: true }
// //     });
// //     const buyingUsers = await prisma.devices.count({
// //       where: {
// //         amount_paid: { gt: 0 }
// //       }
// //     });

// //     const activePercentage = totalDevices > 0 ? (activeUsers / totalDevices) * 100 : 0;
// //     const buyingPercentage = totalDevices > 0 ? (buyingUsers / totalDevices) * 100 : 0;

// //     const uniquePayingUsers = await prisma.payments.groupBy({
// //       by: ['android_id'],
// //       where: { status: 'completed' }
// //     });

// //     const averagePayment = completedPayments > 0 ? totalRevenue / completedPayments : 0;
// //     const averagePaymentPerUser = uniquePayingUsers.length > 0 
// //       ? totalRevenue / uniquePayingUsers.length 
// //       : 0;

// //     const monthlyPaymentsPerUser = uniquePayingUsers.length > 0 
// //       ? monthlyRevenue / uniquePayingUsers.length 
// //       : 0;

// //     const [totalUnlockCodes, usedUnlockCodes, permanentUnlockCodes] = await Promise.all([
// //       prisma.unlock_codes.count(),
// //       prisma.unlock_codes.count({ where: { is_used: true } }),
// //       prisma.unlock_codes.count({ where: { code_type: 'permanent' } })
// //     ]);

// //     let defaultRate = 0;
// //     try {
// //       const pricing = await androidVersionPricingService.getPricingByVersion(11);
// //       if (pricing) {
// //         defaultRate = toNumber(pricing.price);
// //       }
// //     } catch (error) {
// //       // Use fallback
// //     }

// //     return {
// //       totalPayments,
// //       completedPayments,
// //       pendingPayments,
// //       failedPayments,
// //       totalRevenue: parseFloat(totalRevenue.toFixed(2)),
// //       monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
// //       dailyRevenue: parseFloat(dailyRevenue.toFixed(2)),
// //       totalExpectedRevenue: parseFloat(totalExpectedRevenue.toFixed(2)),
// //       totalDebt: parseFloat(totalDebt.toFixed(2)),
// //       totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
// //       creditsPurchasedToday,
// //       creditsPurchasedMonth,
// //       totalCreditsPurchased: completedPayments,
// //       averagePayment: parseFloat(averagePayment.toFixed(2)),
// //       averagePaymentPerUser: parseFloat(averagePaymentPerUser.toFixed(2)),
// //       monthlyAveragePerUser: parseFloat(monthlyPaymentsPerUser.toFixed(2)),
// //       totalDevices,
// //       totalUsers: totalDevices,
// //       activeUsers,
// //       buyingUsers,
// //       fullyPaidDevices,
// //       devicesWithDebt: totalDevices - fullyPaidDevices,
// //       uniquePayingUsers: uniquePayingUsers.length,
// //       activePercentage: parseFloat(activePercentage.toFixed(2)),
// //       buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
// //       unlockCodes: {
// //         total: totalUnlockCodes,
// //         used: usedUnlockCodes,
// //         unused: totalUnlockCodes - usedUnlockCodes,
// //         permanent: permanentUnlockCodes
// //       },
// //       defaultRate: parseFloat(defaultRate.toFixed(2)),
// //       ratePerDay: 20
// //     };
// //   },

// //   async getDevicesByPaymentStatus() {
// //     const devices = await prisma.devices.findMany();
    
// //     const fullyPaid: any[] = [];
// //     const partiallyPaid: any[] = [];
// //     const notPaid: any[] = [];
// //     const errors: any[] = [];

// //     for (const device of devices) {
// //       try {
// //         const balance = await this.calculateDeviceBalance(device.android_id!);
        
// //         if (balance.isFullyPaid) {
// //           fullyPaid.push({ device, balance });
// //         } else if (balance.totalPaid > 0) {
// //           partiallyPaid.push({ device, balance });
// //         } else {
// //           notPaid.push({ device, balance });
// //         }
// //       } catch (error: any) {
// //         errors.push({ androidId: device.android_id, error: error.message });
// //       }
// //     }

// //     return {
// //       fullyPaid,
// //       partiallyPaid,
// //       notPaid,
// //       errors,
// //       summary: {
// //         totalDevices: devices.length,
// //         fullyPaidCount: fullyPaid.length,
// //         partiallyPaidCount: partiallyPaid.length,
// //         notPaidCount: notPaid.length,
// //         errorsCount: errors.length
// //       }
// //     };
// //   }
// // };











// services/paymentService.ts - FIXED VERSION
import { PrismaClient } from '../generated/prisma/index.js';
import { devicesService } from './devicesService.js';
import { androidVersionPricingService } from './appSettingsService.js';
import crypto from 'crypto';

const prisma = new PrismaClient();

const toNumber = (value: any): number => {
  if (typeof value === 'number') return value;
  if (value && typeof value.toNumber === 'function') return value.toNumber();
  return parseFloat(value?.toString() || '0');
};

const generatePaymentToken = (androidId: string, amount: number): string => {
  const timestamp = Date.now();
  const hash = crypto.createHash('sha256')
    .update(`${androidId}-${amount}-${timestamp}`)
    .digest('hex')
    .substring(0, 16)
    .toUpperCase();
  
  return hash.match(/.{1,4}/g)?.join('-') || hash;
};

export const paymentService = {
  // Payment Methods
  async createPaymentMethod(data: any) {
    return await prisma.payment_methods.create({
      data: {
        ...data,
        created_at: new Date()
      }
    });
  },

  async getPaymentMethods() {
    return await prisma.payment_methods.findMany({
      where: { is_active: true }
    });
  },

  async getPaymentMethodById(id: string) {
    return await prisma.payment_methods.findUnique({
      where: { id }
    });
  },

  async updatePaymentMethod(id: string, data: any) {
    return await prisma.payment_methods.update({
      where: { id },
      data
    });
  },

  async deletePaymentMethod(id: string) {
    return await prisma.payment_methods.update({
      where: { id },
      data: { is_active: false }
    });
  },

  // Payment Plans
  async createPaymentPlan(data: any) {
    return await prisma.payment_plans.create({
      data: {
        ...data,
        created_at: new Date()
      }
    });
  },

  async getPaymentPlans() {
    return await prisma.payment_plans.findMany({
      where: { is_active: true }
    });
  },

  async getPaymentPlanById(id: string) {
    return await prisma.payment_plans.findUnique({
      where: { id }
    });
  },

  async updatePaymentPlan(id: string, data: any) {
    return await prisma.payment_plans.update({
      where: { id },
      data
    });
  },

  async getDevicePrice(androidId: string) {
    const device = await devicesService.getDeviceByAndroidId(androidId);
    if (!device) {
      throw new Error('Device not found');
    }

    const androidVersion = device.android_version ? parseInt(device.android_version) : 0;
    const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
    
    if (!pricing && androidVersion >= 11) {
      throw new Error(`No pricing found for Android version ${androidVersion}`);
    }

    return {
      device,
      pricing: pricing ? {
        version: androidVersion,
        price: toNumber(pricing.price),
        currency: pricing.currency
      } : null
    };
  },

  async calculateDeviceBalance(androidId: string) {
    const { device, pricing } = await this.getDevicePrice(androidId);
    
    if (!pricing) {
      throw new Error('Cannot calculate balance - no pricing available');
    }

    const totalPrice = pricing.price;
    const totalPaid = toNumber(device.amount_paid || 0);
    const remainingBalance = totalPrice - totalPaid;
    const isFullyPaid = remainingBalance <= 0;
    const percentagePaid = (totalPaid / totalPrice) * 100;

    return {
      androidId,
      deviceModel: device.device_model,
      androidVersion: pricing.version,
      totalPrice,
      totalPaid,
      remainingBalance: Math.max(0, remainingBalance),
      isFullyPaid,
      percentagePaid: Math.min(100, percentagePaid),
      currency: pricing.currency
    };
  },

  calculateSessionDays(amount: number): number {
    const ratePerDay = 20;
    const days = Math.floor(amount / ratePerDay);
    return days;
  },

  async createUnlockCode(deviceId: string, sessionDays: number, codeType: 'temporary' | 'permanent' = 'temporary') {
    const code = generatePaymentToken(deviceId, Date.now());
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + sessionDays);

    const unlockCode = await prisma.unlock_codes.create({
      data: {
        device_id: deviceId,
        code: code,
        code_type: codeType,
        days_valid: sessionDays,
        is_used: false,
        expires_at: codeType === 'permanent' ? null : expiresAt,
        created_at: new Date()
      }
    });

    return unlockCode;
  },

  // async createPayment(data: {
  //   android_id: string;
  //   payment_amount: number;
  //   payment_method_id?: string;
  //   user_name?: string;
  //   user_gender?: 'male' | 'female' | 'other';
  //   user_date_of_birth?: string | Date;
  //   user_phone?: string;
  //   user_id?: string;
  // }) {
  //   const { device, pricing } = await this.getDevicePrice(data.android_id);
    
  //   if (!pricing) {
  //     throw new Error('No pricing available for this device');
  //   }

  //   let paymentMethodId = data.payment_method_id;
  //   if (!paymentMethodId) {
  //     let defaultMethod = await prisma.payment_methods.findFirst({
  //       where: { 
  //         name: 'Cash',
  //         is_active: true 
  //       }
  //     });
      
  //     if (!defaultMethod) {
  //       defaultMethod = await prisma.payment_methods.create({
  //         data: {
  //           name: 'Cash',
  //           type: 'cash',
  //           description: 'Default cash payment method',
  //           is_active: true,
  //           created_at: new Date()
  //         }
  //       });
  //     }
      
  //     paymentMethodId = defaultMethod.id;
      
  //     if (!paymentMethodId || typeof paymentMethodId !== 'string') {
  //       throw new Error(`Invalid payment method ID generated: ${paymentMethodId}`);
  //     }
  //   }
    
  //   // Verify payment method exists
  //   const paymentMethodExists = await prisma.payment_methods.findUnique({
  //     where: { id: paymentMethodId }
  //   });
    
  //   if (!paymentMethodExists) {
  //     throw new Error(`Payment method with ID ${paymentMethodId} does not exist`);
  //   }

  //   const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

  //   if (isFirstPayment) {
  //     if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
  //       throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
  //     }

  //     const dob = new Date(data.user_date_of_birth);
  //     const today = new Date();
  //     let age = today.getFullYear() - dob.getFullYear();
  //     const monthDiff = today.getMonth() - dob.getMonth();
  //     if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
  //       age--;
  //     }

  //     await devicesService.updateDevice(device.id!, {
  //       user_name: data.user_name,
  //       user_gender: data.user_gender,
  //       user_date_of_birth: dob,
  //       user_age: age,
  //       user_phone: data.user_phone,
  //       user_id: data.user_id,
  //       device_price: pricing.price,
  //       registered: true,
  //       registered_at: new Date()
  //     });
  //   }

  //   const currentPaid = toNumber(device.amount_paid || 0);
  //   const remainingBalance = pricing.price - currentPaid;
    
  //   if (data.payment_amount > remainingBalance) {
  //     throw new Error(
  //       `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
  //     );
  //   }

  //   const sessionDays = this.calculateSessionDays(data.payment_amount);

  //   const payment = await prisma.payments.create({
  //     data: {
  //       android_id: data.android_id,
  //       amount: data.payment_amount,
  //       payment_method_id: paymentMethodId,
  //       transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  //       session_days: sessionDays,
  //       status: 'pending',
  //       created_at: new Date(),
  //       updated_at: new Date()
  //     }
  //   });

  //   const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

  //   // 🔥 CRITICAL FIX: Update device with new amount_paid immediately
  //   const newAmountPaid = currentPaid + data.payment_amount;
  //   const newRemainingBalance = pricing.price - newAmountPaid;
    
  //   await devicesService.updateDevice(device.id!, {
  //     amount_paid: newAmountPaid,
  //     remaining_balance: Math.max(0, newRemainingBalance),
  //     days_remaining: (device.days_remaining || 0) + sessionDays,
  //     updated_at: new Date()
  //   });

  //   return {
  //     ...payment,
  //     unlockCode: unlockCode.code,
  //     sessionDays,
  //     expiresAt: unlockCode.expires_at,
  //     isFirstPayment,
  //     userRegistered: isFirstPayment,
  //     newAmountPaid,
  //     remainingBalance: newRemainingBalance,
  //     message: isFirstPayment 
  //       ? `First payment created. User registered. Device updated. Unlock code generated with ${sessionDays} days validity.`
  //       : `Payment created. Device updated. Unlock code generated with ${sessionDays} days validity.`
  //   };
  // },


// Add this method to paymentService







async createPayment(data: {
  android_id: string;
  payment_amount: number;
  payment_method_id?: string;
  user_name?: string;
  user_gender?: 'male' | 'female' | 'other';
  user_date_of_birth?: string | Date;
  user_phone?: string;
  user_id?: string;
  auto_complete?: boolean;
}) {
  const { device, pricing } = await this.getDevicePrice(data.android_id);
  
  if (!pricing) {
    throw new Error('No pricing available for this device');
  }

  let paymentMethodId = data.payment_method_id;
  let autoComplete = data.auto_complete ?? true;

  if (!paymentMethodId) {
    let defaultMethod = await prisma.payment_methods.findFirst({
      where: { 
        name: 'Cash',
        is_active: true 
      }
    });
    
    if (!defaultMethod) {
      defaultMethod = await prisma.payment_methods.create({
        data: {
          name: 'Cash',
          type: 'cash',
          description: 'Default cash payment method',
          is_active: true,
          created_at: new Date()
        }
      });
    }
    
    paymentMethodId = defaultMethod.id;
    autoComplete = true;
  }
  
  const paymentMethod = await prisma.payment_methods.findUnique({
    where: { id: paymentMethodId }
  });
  
  if (!paymentMethod) {
    throw new Error(`Payment method with ID ${paymentMethodId} does not exist`);
  }

  const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

  if (isFirstPayment) {
    if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
      throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
    }

    const dob = new Date(data.user_date_of_birth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    await devicesService.updateDevice(device.id!, {
      user_name: data.user_name,
      user_gender: data.user_gender,
      user_date_of_birth: dob,
      user_age: age,
      user_phone: data.user_phone,
      user_id: data.user_id,
      device_price: pricing.price,
      registered: true,
      registered_at: new Date()
    });
  }

  const currentPaid = toNumber(device.amount_paid || 0);
  const remainingBalance = pricing.price - currentPaid;
  
  if (data.payment_amount > remainingBalance) {
    throw new Error(
      `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
    );
  }

  const sessionDays = this.calculateSessionDays(data.payment_amount);

  const payment = await prisma.payments.create({
    data: {
      android_id: data.android_id,
      amount: data.payment_amount,
      payment_method_id: paymentMethodId,
      transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      session_days: sessionDays,
      status: autoComplete ? 'completed' : 'pending',
      processed_at: autoComplete ? new Date() : null,
      created_at: new Date(),
      updated_at: new Date()
    }
  });

  const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

  // 🔥 CRITICAL FIX: Update ALL balance fields
  const newAmountPaid = currentPaid + data.payment_amount;
  const newRemainingBalance = pricing.price - newAmountPaid;
  const isFullyPaid = newRemainingBalance <= 0;
  
  await devicesService.updateDevice(device.id!, {
    amount_paid: newAmountPaid,
    remaining_balance: Math.max(0, newRemainingBalance),
    balance: Math.max(0, newRemainingBalance), // ← THIS WAS MISSING
    days_remaining: (device.days_remaining || 0) + sessionDays,
    is_locked: false,
    is_permanent_unlock: isFullyPaid,
    updated_at: new Date()
  });

  // Generate permanent unlock code and token if fully paid
  let permanentUnlockCode = null;
  let deviceToken = null;
  
  if (isFullyPaid) {
    const permCode = await this.createUnlockCode(device.id!, 0, 'permanent');
    permanentUnlockCode = permCode.code;
    
    const token = await devicesService.generateDeviceToken(data.android_id);
    deviceToken = {
      token: token.token,
      expires: token.expires
    };
  }

  return {
    ...payment,
    unlockCode: unlockCode.code,
    permanentUnlockCode,
    deviceToken,
    sessionDays,
    expiresAt: unlockCode.expires_at,
    isFirstPayment,
    userRegistered: isFirstPayment,
    newAmountPaid,
    remainingBalance: Math.max(0, newRemainingBalance),
    isFullyPaid,
    message: isFullyPaid
      ? `🎉 DEVICE FULLY PAID! Unlocked permanently.`
      : isFirstPayment 
        ? `First payment completed. User registered. Device updated. Unlock code generated with ${sessionDays} days validity.`
        : `Payment completed. Device updated. Unlock code generated with ${sessionDays} days validity.`
  };
},



async getPayments() {
    return await prisma.payments.findMany({
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true
      },
      orderBy: { created_at: 'desc' }
    });
  },

  async getPaymentById(id: string) {
    return await prisma.payments.findUnique({
      where: { id },
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true
      }
    });
  },

  async getPaymentsByAndroidId(androidId: string) {
    return await prisma.payments.findMany({
      where: { android_id: androidId },
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true
      },
      orderBy: { created_at: 'desc' }
    });
  },

  async updatePayment(id: string, data: any) {
    return await prisma.payments.update({
      where: { id },
      data: {
        ...data,
        updated_at: new Date()
      }
    });
  },

  async processPayment(id: string, status: 'completed' | 'failed') {
    const payment = await prisma.payments.findUnique({ where: { id } });
    if (!payment) {
      throw new Error('Payment not found');
    }

    const updatedPayment = await prisma.payments.update({
      where: { id },
      data: {
        status,
        processed_at: new Date(),
        updated_at: new Date()
      }
    });

    if (status === 'completed') {
      const device = await devicesService.getDeviceByAndroidId(payment.android_id);
      if (device) {
        const currentPaid = toNumber(device.amount_paid || 0);
        const paymentAmount = toNumber(payment.amount);
        const newAmountPaid = currentPaid + paymentAmount;

        const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
        const currentDays = device.days_remaining || 0;
        const totalDays = currentDays + sessionDays;

        const devicePrice = toNumber(device.device_price || 0);
        const remainingBalance = devicePrice - newAmountPaid;
        const isFullyPaid = remainingBalance <= 0;

        await devicesService.updateDevice(device.id!, {
          amount_paid: newAmountPaid,
          remaining_balance: Math.max(0, remainingBalance),
          days_remaining: totalDays,
          is_locked: false,
          is_permanent_unlock: isFullyPaid,
          updated_at: new Date()
        });

        if (isFullyPaid) {
          const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
          const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
          return {
            ...updatedPayment,
            message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
            permanentUnlockCode: permanentUnlockCode.code,
            deviceToken: deviceToken.token,
            tokenExpires: deviceToken.expires,
            permanentUnlock: true,
            remainingBalance: 0
          };
        }

        return {
          ...updatedPayment,
          message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
          sessionDays: totalDays,
          remainingBalance: remainingBalance
        };
      }
    }

    return updatedPayment;
  },

  async verifyUnlockCode(deviceId: string, code: string) {
    const unlockCode = await prisma.unlock_codes.findFirst({
      where: {
        device_id: deviceId,
        code: code,
        is_used: false
      }
    });

    if (!unlockCode) {
      return {
        valid: false,
        message: 'Invalid or already used unlock code'
      };
    }

    if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
      if (new Date() > unlockCode.expires_at) {
        return {
          valid: false,
          message: 'Unlock code has expired'
        };
      }
    }

    await prisma.unlock_codes.update({
      where: { id: unlockCode.id },
      data: {
        is_used: true,
        used_at: new Date()
      }
    });

    return {
      valid: true,
      message: 'Unlock code verified successfully',
      codeType: unlockCode.code_type,
      daysValid: unlockCode.days_valid,
      expiresAt: unlockCode.expires_at
    };
  },

  async getUnlockCodesByDeviceId(deviceId: string) {
    return await prisma.unlock_codes.findMany({
      where: { device_id: deviceId },
      orderBy: { created_at: 'desc' }
    });
  },

  async getPaymentStatistics() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      totalPayments,
      completedPayments,
      pendingPayments,
      failedPayments
    ] = await Promise.all([
      prisma.payments.count(),
      prisma.payments.count({ where: { status: 'completed' } }),
      prisma.payments.count({ where: { status: 'pending' } }),
      prisma.payments.count({ where: { status: 'failed' } })
    ]);

    const totalRevenueResult = await prisma.payments.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true }
    });

    const totalRevenue = totalRevenueResult._sum.amount 
      ? toNumber(totalRevenueResult._sum.amount) 
      : 0;

    const monthlyRevenueResult = await prisma.payments.aggregate({
      where: {
        status: 'completed',
        created_at: { gte: startOfMonth }
      },
      _sum: { amount: true }
    });

    const monthlyRevenue = monthlyRevenueResult._sum.amount 
      ? toNumber(monthlyRevenueResult._sum.amount) 
      : 0;

    const dailyRevenueResult = await prisma.payments.aggregate({
      where: {
        status: 'completed',
        created_at: { gte: startOfDay }
      },
      _sum: { amount: true }
    });

    const dailyRevenue = dailyRevenueResult._sum.amount 
      ? toNumber(dailyRevenueResult._sum.amount) 
      : 0;

    const creditsPurchasedToday = await prisma.payments.count({
      where: {
        status: 'completed',
        created_at: { gte: startOfDay }
      }
    });

    const creditsPurchasedMonth = await prisma.payments.count({
      where: {
        status: 'completed',
        created_at: { gte: startOfMonth }
      }
    });

    const devices = await prisma.devices.findMany();
    let totalExpectedRevenue = 0;
    let totalDebt = 0;
    let fullyPaidDevices = 0;
    let totalRemainingBalance = 0;

    for (const device of devices) {
      try {
        const balance = await this.calculateDeviceBalance(device.android_id!);
        totalExpectedRevenue += balance.totalPrice;
        totalDebt += balance.remainingBalance;
        totalRemainingBalance += balance.remainingBalance;
        if (balance.isFullyPaid) fullyPaidDevices++;
      } catch (error) {
        // Skip devices without pricing
      }
    }

    const totalDevices = devices.length;
    const activeUsers = await prisma.devices.count({
      where: { is_active: true }
    });
    const buyingUsers = await prisma.devices.count({
      where: {
        amount_paid: { gt: 0 }
      }
    });

    const activePercentage = totalDevices > 0 ? (activeUsers / totalDevices) * 100 : 0;
    const buyingPercentage = totalDevices > 0 ? (buyingUsers / totalDevices) * 100 : 0;

    const uniquePayingUsers = await prisma.payments.groupBy({
      by: ['android_id'],
      where: { status: 'completed' }
    });

    const averagePayment = completedPayments > 0 ? totalRevenue / completedPayments : 0;
    const averagePaymentPerUser = uniquePayingUsers.length > 0 
      ? totalRevenue / uniquePayingUsers.length 
      : 0;

    const monthlyPaymentsPerUser = uniquePayingUsers.length > 0 
      ? monthlyRevenue / uniquePayingUsers.length 
      : 0;

    const [totalUnlockCodes, usedUnlockCodes, permanentUnlockCodes] = await Promise.all([
      prisma.unlock_codes.count(),
      prisma.unlock_codes.count({ where: { is_used: true } }),
      prisma.unlock_codes.count({ where: { code_type: 'permanent' } })
    ]);

    let defaultRate = 0;
    try {
      const pricing = await androidVersionPricingService.getPricingByVersion(11);
      if (pricing) {
        defaultRate = toNumber(pricing.price);
      }
    } catch (error) {
      // Use fallback
    }

    return {
      totalPayments,
      completedPayments,
      pendingPayments,
      failedPayments,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
      dailyRevenue: parseFloat(dailyRevenue.toFixed(2)),
      totalExpectedRevenue: parseFloat(totalExpectedRevenue.toFixed(2)),
      totalDebt: parseFloat(totalDebt.toFixed(2)),
      totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
      creditsPurchasedToday,
      creditsPurchasedMonth,
      totalCreditsPurchased: completedPayments,
      averagePayment: parseFloat(averagePayment.toFixed(2)),
      averagePaymentPerUser: parseFloat(averagePaymentPerUser.toFixed(2)),
      monthlyAveragePerUser: parseFloat(monthlyPaymentsPerUser.toFixed(2)),
      totalDevices,
      totalUsers: totalDevices,
      activeUsers,
      buyingUsers,
      fullyPaidDevices,
      devicesWithDebt: totalDevices - fullyPaidDevices,
      uniquePayingUsers: uniquePayingUsers.length,
      activePercentage: parseFloat(activePercentage.toFixed(2)),
      buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
      unlockCodes: {
        total: totalUnlockCodes,
        used: usedUnlockCodes,
        unused: totalUnlockCodes - usedUnlockCodes,
        permanent: permanentUnlockCodes
      },
      defaultRate: parseFloat(defaultRate.toFixed(2)),
      ratePerDay: 20
    };
  },

  async getDevicesByPaymentStatus() {
    const devices = await prisma.devices.findMany();
    
    const fullyPaid: any[] = [];
    const partiallyPaid: any[] = [];
    const notPaid: any[] = [];
    const errors: any[] = [];

    for (const device of devices) {
      try {
        const balance = await this.calculateDeviceBalance(device.android_id!);
        
        if (balance.isFullyPaid) {
          fullyPaid.push({ device, balance });
        } else if (balance.totalPaid > 0) {
          partiallyPaid.push({ device, balance });
        } else {
          notPaid.push({ device, balance });
        }
      } catch (error: any) {
        errors.push({ androidId: device.android_id, error: error.message });
      }
    }

    return {
      fullyPaid,
      partiallyPaid,
      notPaid,
      errors,
      summary: {
        totalDevices: devices.length,
        fullyPaidCount: fullyPaid.length,
        partiallyPaidCount: partiallyPaid.length,
        notPaidCount: notPaid.length,
        errorsCount: errors.length
      }
    };
  }
};