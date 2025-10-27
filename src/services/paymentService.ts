import { PrismaClient } from '../generated/prisma/index.js';
import { 
  CreatePaymentInput, 
  UpdatePaymentInput,
  CreatePaymentPlanInput,
  UpdatePaymentPlanInput,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput
} from '../schema/paymentSchema.js';
import { devicesService } from './devicesService.js';
import { androidVersionPricingService } from './appSettingsService.js';
import crypto from 'crypto';

const prisma = new PrismaClient();

// Helper function to convert Decimal to number
const toNumber = (value: any): number => {
  if (typeof value === 'number') return value;
  if (value && typeof value.toNumber === 'function') return value.toNumber();
  return parseFloat(value?.toString() || '0');
};

// Helper function to generate ZESA-style token
const generatePaymentToken = (androidId: string, amount: number): string => {
  const timestamp = Date.now();
  const hash = crypto.createHash('sha256')
    .update(`${androidId}-${amount}-${timestamp}`)
    .digest('hex')
    .substring(0, 16)
    .toUpperCase();
  
  // Format as XXXX-XXXX-XXXX-XXXX (like ZESA token)
  return hash.match(/.{1,4}/g)?.join('-') || hash;
};

export const paymentService = {
  // Payment Methods
  async createPaymentMethod(data: CreatePaymentMethodInput) {
    return await prisma.payment_methods.create({
      data: {
        ...data,
        created_at: new Date(),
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

  async updatePaymentMethod(id: string, data: UpdatePaymentMethodInput) {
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
  async createPaymentPlan(data: CreatePaymentPlanInput) {
    return await prisma.payment_plans.create({
      data: {
        ...data,
        created_at: new Date(),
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

  async updatePaymentPlan(id: string, data: UpdatePaymentPlanInput) {
    return await prisma.payment_plans.update({
      where: { id },
      data
    });
  },

  // 🔥 GET DEVICE PRICE BASED ON ANDROID VERSION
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
        currency: pricing.currency,
      } : null,
    };
  },

  // 🔥 CALCULATE DEVICE BALANCE AND DEBT
  async calculateDeviceBalance(androidId: string) {
    const { device, pricing } = await this.getDevicePrice(androidId);
    
    if (!pricing) {
      throw new Error('Cannot calculate balance - no pricing available');
    }

    const currentBalance = device.balance ? toNumber(device.balance) : 0;
    const totalPrice = pricing.price;
    const totalPaid = currentBalance;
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
      currency: pricing.currency,
    };
  },

  // 🔥 CALCULATE SESSION DAYS BASED ON PAYMENT
  // Formula: $100 = 5 days (probability-based for 6 months = 180 days)
  calculateSessionDays(amount: number): number {
    const ratePerDay = 100 / 5; // $20 per day
    const days = Math.floor(amount / ratePerDay);
    return days;
  },

  // 🔥 CREATE UNLOCK CODE FOR PAYMENT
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
        created_at: new Date(),
      }
    });

    return unlockCode;
  },

  // Payments
  async createPayment(data: CreatePaymentInput) {
    const { device, pricing } = await this.getDevicePrice(data.android_id);

    if (!pricing) {
      throw new Error('No pricing available for this device');
    }

    // Verify amount doesn't exceed remaining balance
    const balance = await this.calculateDeviceBalance(data.android_id);
    if (data.amount > balance.remainingBalance) {
      throw new Error(
        `Payment amount ($${data.amount}) exceeds remaining balance ($${balance.remainingBalance})`
      );
    }

    // Calculate session days for this payment
    const sessionDays = this.calculateSessionDays(data.amount);

    // Create payment
    const payment = await prisma.payments.create({
      data: {
        ...data,
        transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        session_days: sessionDays,
        created_at: new Date(),
        updated_at: new Date(),
      }
    });

    // Create unlock code for this payment
    const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

    return {
      ...payment,
      unlockCode: unlockCode.code,
      sessionDays,
      expiresAt: unlockCode.expires_at,
      message: `Payment created. Unlock code generated with ${sessionDays} days validity.`,
    };
  },

  async getPayments() {
    return await prisma.payments.findMany({
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true,
      },
      orderBy: { created_at: 'desc' }
    });
  },

  async getPaymentById(id: string) {
    return await prisma.payments.findUnique({
      where: { id },
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true,
      }
    });
  },

  async getPaymentsByAndroidId(androidId: string) {
    return await prisma.payments.findMany({
      where: { android_id: androidId },
      include: {
        payment_methods_payments_payment_method_idTopayment_methods: true,
        payment_plans: true,
      },
      orderBy: { created_at: 'desc' }
    });
  },

  async updatePayment(id: string, data: UpdatePaymentInput) {
    return await prisma.payments.update({
      where: { id },
      data: {
        ...data,
        updated_at: new Date(),
      }
    });
  },

  // 🔥 PROCESS PAYMENT WITH BALANCE TRACKING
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
        updated_at: new Date(),
      }
    });

    if (status === 'completed') {
      const device = await devicesService.getDeviceByAndroidId(payment.android_id);
      if (device) {
        const currentBalance = device.balance ? toNumber(device.balance) : 0;
        const paymentAmount = toNumber(payment.amount);
        const newBalance = currentBalance + paymentAmount;

        // Calculate new session days
        const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount);
        const currentDays = device.days_remaining || 0;
        const totalDays = currentDays + sessionDays;

        // Check if device is fully paid
        const balanceInfo = await this.calculateDeviceBalance(payment.android_id);
        const isFullyPaid = balanceInfo.isFullyPaid;

        // Update device
        await devicesService.updateDevice(device.id!, {
          balance: newBalance,
          days_remaining: totalDays,
          is_locked: false,
          is_permanent_unlock: isFullyPaid, // 🔥 UNLOCK FOREVER IF FULLY PAID
          updated_at: new Date(),
        });

        // 🔥 Generate permanent unlock code if fully paid
        if (isFullyPaid) {
          const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
          const deviceToken = await devicesService.generateDeviceToken(payment.android_id);
          
          return {
            ...updatedPayment,
            message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
            balanceInfo,
            permanentUnlockCode: permanentUnlockCode.code,
            deviceToken: deviceToken.token,
            tokenExpires: deviceToken.expires,
            permanentUnlock: true,
          };
        }

        return {
          ...updatedPayment,
          message: `Payment successful. ${sessionDays} days added. Balance remaining: $${balanceInfo.remainingBalance}`,
          balanceInfo,
          sessionDays: totalDays,
        };
      }
    }

    return updatedPayment;
  },

  // 🔥 VERIFY UNLOCK CODE
  async verifyUnlockCode(deviceId: string, code: string) {
    const unlockCode = await prisma.unlock_codes.findFirst({
      where: {
        device_id: deviceId,
        code: code,
        is_used: false,
      }
    });

    if (!unlockCode) {
      return {
        valid: false,
        message: 'Invalid or already used unlock code',
      };
    }

    // Check if code is expired (for temporary codes)
    if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
      if (new Date() > unlockCode.expires_at) {
        return {
          valid: false,
          message: 'Unlock code has expired',
        };
      }
    }

    // Mark code as used
    await prisma.unlock_codes.update({
      where: { id: unlockCode.id },
      data: {
        is_used: true,
        used_at: new Date(),
      }
    });

    return {
      valid: true,
      message: 'Unlock code verified successfully',
      codeType: unlockCode.code_type,
      daysValid: unlockCode.days_valid,
      expiresAt: unlockCode.expires_at,
    };
  },

  // 🔥 GET UNLOCK CODES FOR DEVICE
  async getUnlockCodesByDeviceId(deviceId: string) {
    return await prisma.unlock_codes.findMany({
      where: { device_id: deviceId },
      orderBy: { created_at: 'desc' }
    });
  },

  // 🔥 GET ALL PAYMENT STATISTICS
  async getPaymentStatistics() {
    const totalPayments = await prisma.payments.count();
    const completedPayments = await prisma.payments.count({
      where: { status: 'completed' }
    });
    const pendingPayments = await prisma.payments.count({
      where: { status: 'pending' }
    });
    const failedPayments = await prisma.payments.count({
      where: { status: 'failed' }
    });

    const totalRevenueResult = await prisma.payments.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true }
    });

    const totalRevenue = totalRevenueResult._sum.amount 
      ? toNumber(totalRevenueResult._sum.amount) 
      : 0;

    // Get all devices with pricing
    const devices = await prisma.devices.findMany();
    let totalExpectedRevenue = 0;
    let totalDebt = 0;
    let fullyPaidDevices = 0;

    for (const device of devices) {
      try {
        const balance = await this.calculateDeviceBalance(device.android_id!);
        totalExpectedRevenue += balance.totalPrice;
        totalDebt += balance.remainingBalance;
        if (balance.isFullyPaid) fullyPaidDevices++;
      } catch (error) {
        // Skip devices without pricing
      }
    }

    // Get unlock codes stats
    const totalUnlockCodes = await prisma.unlock_codes.count();
    const usedUnlockCodes = await prisma.unlock_codes.count({
      where: { is_used: true }
    });
    const permanentUnlockCodes = await prisma.unlock_codes.count({
      where: { code_type: 'permanent' }
    });

    return {
      totalPayments,
      completedPayments,
      pendingPayments,
      failedPayments,
      totalRevenue,
      totalExpectedRevenue,
      totalDebt,
      totalDevices: devices.length,
      fullyPaidDevices,
      devicesWithDebt: devices.length - fullyPaidDevices,
      averagePayment: totalPayments > 0 ? totalRevenue / completedPayments : 0,
      unlockCodes: {
        total: totalUnlockCodes,
        used: usedUnlockCodes,
        unused: totalUnlockCodes - usedUnlockCodes,
        permanent: permanentUnlockCodes,
      }
    };
  },

  // 🔥 GET DEVICES BY PAYMENT STATUS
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
        errorsCount: errors.length,
      }
    };
  }
};











