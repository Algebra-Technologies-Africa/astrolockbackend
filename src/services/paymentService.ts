// services/paymentService.ts - TOKENS ONLY VERSION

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

  // Calculate session days based on device price
  calculateSessionDays(amount: number, devicePrice: number): number {
    if (devicePrice <= 0) return 0;
    
    const ratePerDollar = 1.5 / devicePrice;
    const totalDays = amount * ratePerDollar * devicePrice;
    
    return Math.floor(totalDays);
  },

  // Keep unlock codes for backward compatibility but not required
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
    idempotency_key?: string;
  }) {
    // 🔥 VALIDATION: Payment amount cannot be 0
    if (data.payment_amount <= 0) {
      throw new Error('Payment amount must be greater than 0');
    }

    const { device, pricing } = await this.getDevicePrice(data.android_id);
    
    if (!pricing) {
      throw new Error('No pricing available for this device');
    }

    // 🔥 CHECK FOR DUPLICATES
    if (data.idempotency_key) {
      const existingPayment = await prisma.payments.findFirst({
        where: {
          android_id: data.android_id,
          amount: data.payment_amount,
          transaction_id: { contains: data.idempotency_key }
        }
      });

      if (existingPayment) {
        console.log('⚠️ DUPLICATE PAYMENT DETECTED - RETURNING EXISTING');
        
        // Return existing payment with token info
        const existingDevice = await devicesService.getDeviceByAndroidId(data.android_id);
        
        return {
          ...existingPayment,
          deviceToken: existingDevice?.device_token_hash ? {
            message: 'Token already generated for this payment',
            expires: existingDevice.token_expires,
            sessionDays: existingPayment.session_days,
            note: 'Use existing token from device'
          } : null,
          message: 'Payment already exists (duplicate prevented)',
          isDuplicate: true
        };
      }
    }

    // Check for recent duplicate (within 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentDuplicate = await prisma.payments.findFirst({
      where: {
        android_id: data.android_id,
        amount: data.payment_amount,
        created_at: { gte: fiveMinutesAgo },
        status: { in: ['pending', 'completed'] }
      },
      orderBy: { created_at: 'desc' }
    });

    if (recentDuplicate) {
      console.log('⚠️ RECENT DUPLICATE PAYMENT DETECTED');
      
      const existingDevice = await devicesService.getDeviceByAndroidId(data.android_id);
      
      return {
        ...recentDuplicate,
        deviceToken: existingDevice?.device_token_hash ? {
          message: 'Token already generated for this payment',
          expires: existingDevice.token_expires,
          sessionDays: recentDuplicate.session_days,
          note: 'Use existing token from device'
        } : null,
        message: 'Payment already created within last 5 minutes (duplicate prevented)',
        isDuplicate: true
      };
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

    // Calculate session days based on device price
    const sessionDays = this.calculateSessionDays(data.payment_amount, pricing.price);
    console.log(`💰 Device Price: $${pricing.price}`);
    console.log(`💵 Payment Amount: $${data.payment_amount}`);
    console.log(`📅 Session Days: ${sessionDays}`);

    const transactionId = data.idempotency_key 
      ? `TXN-${Date.now()}-${data.idempotency_key}`
      : `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const payment = await prisma.payments.create({
      data: {
        android_id: data.android_id,
        amount: data.payment_amount,
        payment_method_id: paymentMethodId,
        transaction_id: transactionId,
        session_days: sessionDays,
        status: autoComplete ? 'completed' : 'pending',
        processed_at: autoComplete ? new Date() : null,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    // Create unlock code for backward compatibility (optional)
    const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

    const newAmountPaid = currentPaid + data.payment_amount;
    const newRemainingBalance = pricing.price - newAmountPaid;
    const isFullyPaid = newRemainingBalance <= 0;
    
    await devicesService.updateDevice(device.id!, {
      amount_paid: newAmountPaid,
      remaining_balance: Math.max(0, newRemainingBalance),
      balance: Math.max(0, newRemainingBalance),
      days_remaining: (device.days_remaining || 0) + sessionDays,
      is_locked: false,
      is_permanent_unlock: isFullyPaid,
      updated_at: new Date()
    });

    let permanentUnlockCode = null;
    let deviceToken = null;
    
    // ✅ GENERATE TOKEN FOR EVERY PAYMENT (ZESA-STYLE)
    console.log('🔑 GENERATING SESSION TOKEN');
    
    // Calculate token expiry based on session days
    const tokenExpiryDate = new Date();
    if (isFullyPaid) {
      // Permanent token - set expiry far in future (10 years)
      tokenExpiryDate.setFullYear(tokenExpiryDate.getFullYear() + 10);
    } else {
      // Session token - expires after session days
      tokenExpiryDate.setDate(tokenExpiryDate.getDate() + sessionDays);
    }

    // Generate token for this payment session
    const token = await devicesService.generateSessionToken(
      data.android_id, 
      sessionDays,
      isFullyPaid
    );

    deviceToken = {
      token: token.token,
      expires: isFullyPaid ? null : tokenExpiryDate,
      sessionDays: sessionDays,
      validUntil: isFullyPaid ? 'Permanent' : tokenExpiryDate.toISOString(),
      isPermanent: isFullyPaid,
      tokenType: isFullyPaid ? 'PERMANENT' : 'SESSION'
    };

    console.log(`🔑 Token generated: ${token.token.substring(0, 10)}...`);
    console.log(`⏰ Valid for ${isFullyPaid ? 'PERMANENT' : sessionDays + ' days'}`);
    console.log(`📅 Expires: ${isFullyPaid ? 'Never' : tokenExpiryDate.toISOString()}`);

    // Generate permanent unlock code if fully paid (backward compatibility)
    if (isFullyPaid) {
      console.log('🎉 DEVICE FULLY PAID - PERMANENT UNLOCK');
      const permCode = await this.createUnlockCode(device.id!, 0, 'permanent');
      permanentUnlockCode = permCode.code;
    }

    return {
      ...payment,
      unlockCode: unlockCode.code, // Keep for backward compatibility
      permanentUnlockCode,
      deviceToken,  // ✅ ALWAYS INCLUDED NOW
      sessionDays,
      expiresAt: unlockCode.expires_at,
      isFirstPayment,
      userRegistered: isFirstPayment,
      newAmountPaid,
      remainingBalance: Math.max(0, newRemainingBalance),
      isFullyPaid,
      isDuplicate: false,
      message: isFullyPaid
        ? `🎉 DEVICE FULLY PAID! Token: ${deviceToken?.token?.substring(0, 20)}... (PERMANENT - Never expires)`
        : isFirstPayment 
          ? `✅ First payment successful! Token: ${deviceToken?.token?.substring(0, 20)}... (Valid for ${sessionDays} days). Remaining: $${newRemainingBalance.toFixed(2)}`
          : `✅ Payment successful! Token: ${deviceToken?.token?.substring(0, 20)}... (Valid for ${sessionDays} days). Remaining: $${newRemainingBalance.toFixed(2)}`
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

  async deletePayment(id: string) {
    try {
      await prisma.payments.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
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

        const devicePrice = toNumber(device.device_price || 0);
        const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount, devicePrice);
        const currentDays = device.days_remaining || 0;
        const totalDays = currentDays + sessionDays;

        const remainingBalance = devicePrice - newAmountPaid;
        const isFullyPaid = remainingBalance <= 0;

        await devicesService.updateDevice(device.id!, {
          amount_paid: newAmountPaid,
          remaining_balance: Math.max(0, remainingBalance),
          balance: Math.max(0, remainingBalance),
          days_remaining: totalDays,
          is_locked: false,
          is_permanent_unlock: isFullyPaid,
          updated_at: new Date()
        });

        // Generate token when processing payment
        const token = await devicesService.generateSessionToken(
          payment.android_id,
          sessionDays,
          isFullyPaid
        );

        if (isFullyPaid) {
          const permanentUnlockCode = await this.createUnlockCode(device.id!, 0, 'permanent');
          
          return {
            ...updatedPayment,
            message: '🎉 DEVICE FULLY PAID! Unlocked permanently.',
            permanentUnlockCode: permanentUnlockCode.code,
            deviceToken: {
              token: token.token,
              expires: null,
              isPermanent: true
            },
            permanentUnlock: true,
            remainingBalance: 0
          };
        }

        return {
          ...updatedPayment,
          message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
          deviceToken: {
            token: token.token,
            expires: token.expires,
            sessionDays: sessionDays
          },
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
      rateInfo: `$1 = 1.5 days (adjusted by phone price) - TOKENS USED FOR UNLOCK`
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






















// // services/paymentService.ts - COMPLETE FIX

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
//         created_at: new Date()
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
//         created_at: new Date()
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
//         currency: pricing.currency
//       } : null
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
//       currency: pricing.currency
//     };
//   },

//   // 🔥 NEW: Calculate session days based on device price
//   calculateSessionDays(amount: number, devicePrice: number): number {
//     if (devicePrice <= 0) return 0;
    
//     // Calculate rate: $1 buys you (1.5 / devicePrice) of the phone
//     // Example: $190 phone → $1 = 1.5/190 = 0.00789 of phone ≈ 1.5 days per dollar
//     // Example: $400 phone → $1 = 1.5/400 = 0.00375 of phone ≈ 0.75 days per dollar
    
//     const ratePerDollar = 1.5 / devicePrice; // percentage of phone per dollar
//     const totalDays = amount * ratePerDollar * devicePrice; // convert to days
    
//     return Math.floor(totalDays);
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
//         created_at: new Date()
//       }
//     });

//     return unlockCode;
//   },

//   async createPayment(data: {
//     android_id: string;
//     payment_amount: number;
//     payment_method_id?: string;
//     user_name?: string;
//     user_gender?: 'male' | 'female' | 'other';
//     user_date_of_birth?: string | Date;
//     user_phone?: string;
//     user_id?: string;
//     auto_complete?: boolean;
//     idempotency_key?: string;
//   }) {
//     // 🔥 VALIDATION: Payment amount cannot be 0
//     if (data.payment_amount <= 0) {
//       throw new Error('Payment amount must be greater than 0');
//     }

//     const { device, pricing } = await this.getDevicePrice(data.android_id);
    
//     if (!pricing) {
//       throw new Error('No pricing available for this device');
//     }

//     // 🔥 CHECK FOR DUPLICATES
//     if (data.idempotency_key) {
//       const existingPayment = await prisma.payments.findFirst({
//         where: {
//           android_id: data.android_id,
//           amount: data.payment_amount,
//           transaction_id: { contains: data.idempotency_key }
//         }
//       });

//       if (existingPayment) {
//         console.log('⚠️ DUPLICATE PAYMENT DETECTED - RETURNING EXISTING');
//         return {
//           ...existingPayment,
//           message: 'Payment already exists (duplicate prevented)',
//           isDuplicate: true
//         };
//       }
//     }

//     // Check for recent duplicate (within 5 minutes)
//     const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
//     const recentDuplicate = await prisma.payments.findFirst({
//       where: {
//         android_id: data.android_id,
//         amount: data.payment_amount,
//         created_at: { gte: fiveMinutesAgo },
//         status: { in: ['pending', 'completed'] }
//       },
//       orderBy: { created_at: 'desc' }
//     });

//     if (recentDuplicate) {
//       console.log('⚠️ RECENT DUPLICATE PAYMENT DETECTED');
//       return {
//         ...recentDuplicate,
//         message: 'Payment already created within last 5 minutes (duplicate prevented)',
//         isDuplicate: true
//       };
//     }

//     let paymentMethodId = data.payment_method_id;
//     let autoComplete = data.auto_complete ?? true;

//     if (!paymentMethodId) {
//       let defaultMethod = await prisma.payment_methods.findFirst({
//         where: { 
//           name: 'Cash',
//           is_active: true 
//         }
//       });
      
//       if (!defaultMethod) {
//         defaultMethod = await prisma.payment_methods.create({
//           data: {
//             name: 'Cash',
//             type: 'cash',
//             description: 'Default cash payment method',
//             is_active: true,
//             created_at: new Date()
//           }
//         });
//       }
      
//       paymentMethodId = defaultMethod.id;
//       autoComplete = true;
//     }
    
//     const paymentMethod = await prisma.payment_methods.findUnique({
//       where: { id: paymentMethodId }
//     });
    
//     if (!paymentMethod) {
//       throw new Error(`Payment method with ID ${paymentMethodId} does not exist`);
//     }

//     const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

//     if (isFirstPayment) {
//       if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
//         throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
//       }

//       const dob = new Date(data.user_date_of_birth);
//       const today = new Date();
//       let age = today.getFullYear() - dob.getFullYear();
//       const monthDiff = today.getMonth() - dob.getMonth();
//       if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
//         age--;
//       }

//       await devicesService.updateDevice(device.id!, {
//         user_name: data.user_name,
//         user_gender: data.user_gender,
//         user_date_of_birth: dob,
//         user_age: age,
//         user_phone: data.user_phone,
//         user_id: data.user_id,
//         device_price: pricing.price,
//         registered: true,
//         registered_at: new Date()
//       });
//     }

//     const currentPaid = toNumber(device.amount_paid || 0);
//     const remainingBalance = pricing.price - currentPaid;
    
//     if (data.payment_amount > remainingBalance) {
//       throw new Error(
//         `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
//       );
//     }

//     // 🔥 FIX: Calculate session days based on device price
//     const sessionDays = this.calculateSessionDays(data.payment_amount, pricing.price);
//     console.log(`💰 Device Price: $${pricing.price}`);
//     console.log(`💵 Payment Amount: $${data.payment_amount}`);
//     console.log(`📅 Session Days: ${sessionDays}`);

//     const transactionId = data.idempotency_key 
//       ? `TXN-${Date.now()}-${data.idempotency_key}`
//       : `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

//     const payment = await prisma.payments.create({
//       data: {
//         android_id: data.android_id,
//         amount: data.payment_amount,
//         payment_method_id: paymentMethodId,
//         transaction_id: transactionId,
//         session_days: sessionDays,
//         status: autoComplete ? 'completed' : 'pending',
//         processed_at: autoComplete ? new Date() : null,
//         created_at: new Date(),
//         updated_at: new Date()
//       }
//     });

//     const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//     const newAmountPaid = currentPaid + data.payment_amount;
//     const newRemainingBalance = pricing.price - newAmountPaid;
//     const isFullyPaid = newRemainingBalance <= 0;
    
//     await devicesService.updateDevice(device.id!, {
//       amount_paid: newAmountPaid,
//       remaining_balance: Math.max(0, newRemainingBalance),
//       balance: Math.max(0, newRemainingBalance),
//       days_remaining: (device.days_remaining || 0) + sessionDays,
//       is_locked: false,
//       is_permanent_unlock: isFullyPaid,
//       updated_at: new Date()
//     });

//     let permanentUnlockCode = null;
//     let deviceToken = null;
    
//     // 🔥 FIX: Generate token when fully paid
//     if (isFullyPaid) {
//       console.log('🎉 DEVICE FULLY PAID - GENERATING TOKEN');
//       const permCode = await this.createUnlockCode(device.id!, 0, 'permanent');
//       permanentUnlockCode = permCode.code;
      
//       const token = await devicesService.generateDeviceToken(data.android_id);
//       deviceToken = {
//         token: token.token,
//         expires: token.expires
//       };
//       console.log(`🔑 Token generated: ${token.token.substring(0, 10)}...`);
//     }

//     return {
//       ...payment,
//       unlockCode: unlockCode.code,
//       permanentUnlockCode,
//       deviceToken,
//       sessionDays,
//       expiresAt: unlockCode.expires_at,
//       isFirstPayment,
//       userRegistered: isFirstPayment,
//       newAmountPaid,
//       remainingBalance: Math.max(0, newRemainingBalance),
//       isFullyPaid,
//       isDuplicate: false,
//       message: isFullyPaid
//         ? `🎉 DEVICE FULLY PAID! Unlocked permanently. Token: ${deviceToken?.token}`
//         : isFirstPayment 
//           ? `First payment completed. User registered. ${sessionDays} days added.`
//           : `Payment completed. ${sessionDays} days added. Remaining: $${newRemainingBalance.toFixed(2)}`
//     };
//   },

//   async getPayments() {
//     return await prisma.payments.findMany({
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentById(id: string) {
//     return await prisma.payments.findUnique({
//       where: { id },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       }
//     });
//   },

//   async getPaymentsByAndroidId(androidId: string) {
//     return await prisma.payments.findMany({
//       where: { android_id: androidId },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async updatePayment(id: string, data: any) {
//     return await prisma.payments.update({
//       where: { id },
//       data: {
//         ...data,
//         updated_at: new Date()
//       }
//     });
//   },

//   // 🔥 NEW: Delete payment
//   async deletePayment(id: string) {
//     try {
//       await prisma.payments.delete({
//         where: { id }
//       });
//       return true;
//     } catch (error) {
//       return false;
//     }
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
//         updated_at: new Date()
//       }
//     });

//     if (status === 'completed') {
//       const device = await devicesService.getDeviceByAndroidId(payment.android_id);
//       if (device) {
//         const currentPaid = toNumber(device.amount_paid || 0);
//         const paymentAmount = toNumber(payment.amount);
//         const newAmountPaid = currentPaid + paymentAmount;

//         const devicePrice = toNumber(device.device_price || 0);
//         const sessionDays = payment.session_days || this.calculateSessionDays(paymentAmount, devicePrice);
//         const currentDays = device.days_remaining || 0;
//         const totalDays = currentDays + sessionDays;

//         const remainingBalance = devicePrice - newAmountPaid;
//         const isFullyPaid = remainingBalance <= 0;

//         await devicesService.updateDevice(device.id!, {
//           amount_paid: newAmountPaid,
//           remaining_balance: Math.max(0, remainingBalance),
//           balance: Math.max(0, remainingBalance),
//           days_remaining: totalDays,
//           is_locked: false,
//           is_permanent_unlock: isFullyPaid,
//           updated_at: new Date()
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
//             remainingBalance: 0
//           };
//         }

//         return {
//           ...updatedPayment,
//           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
//           sessionDays: totalDays,
//           remainingBalance: remainingBalance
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
//         is_used: false
//       }
//     });

//     if (!unlockCode) {
//       return {
//         valid: false,
//         message: 'Invalid or already used unlock code'
//       };
//     }

//     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
//       if (new Date() > unlockCode.expires_at) {
//         return {
//           valid: false,
//           message: 'Unlock code has expired'
//         };
//       }
//     }

//     await prisma.unlock_codes.update({
//       where: { id: unlockCode.id },
//       data: {
//         is_used: true,
//         used_at: new Date()
//       }
//     });

//     return {
//       valid: true,
//       message: 'Unlock code verified successfully',
//       codeType: unlockCode.code_type,
//       daysValid: unlockCode.days_valid,
//       expiresAt: unlockCode.expires_at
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
//       failedPayments
//     ] = await Promise.all([
//       prisma.payments.count(),
//       prisma.payments.count({ where: { status: 'completed' } }),
//       prisma.payments.count({ where: { status: 'pending' } }),
//       prisma.payments.count({ where: { status: 'failed' } })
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
//       prisma.unlock_codes.count({ where: { code_type: 'permanent' } })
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
//         permanent: permanentUnlockCodes
//       },
//       defaultRate: parseFloat(defaultRate.toFixed(2)),
//       rateInfo: `$1 = 1.5 days (adjusted by phone price)`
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
//         errorsCount: errors.length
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
//         created_at: new Date()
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
//         created_at: new Date()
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
//         currency: pricing.currency
//       } : null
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
//       currency: pricing.currency
//     };
//   },

//   calculateSessionDays(amount: number): number {
//     const ratePerDay = 20;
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
//         created_at: new Date()
//       }
//     });

//     return unlockCode;
//   },

//   // async createPayment(data: {
//   //   android_id: string;
//   //   payment_amount: number;
//   //   payment_method_id?: string;
//   //   user_name?: string;
//   //   user_gender?: 'male' | 'female' | 'other';
//   //   user_date_of_birth?: string | Date;
//   //   user_phone?: string;
//   //   user_id?: string;
//   // }) {
//   //   const { device, pricing } = await this.getDevicePrice(data.android_id);
    
//   //   if (!pricing) {
//   //     throw new Error('No pricing available for this device');
//   //   }

//   //   let paymentMethodId = data.payment_method_id;
//   //   if (!paymentMethodId) {
//   //     let defaultMethod = await prisma.payment_methods.findFirst({
//   //       where: { 
//   //         name: 'Cash',
//   //         is_active: true 
//   //       }
//   //     });
      
//   //     if (!defaultMethod) {
//   //       defaultMethod = await prisma.payment_methods.create({
//   //         data: {
//   //           name: 'Cash',
//   //           type: 'cash',
//   //           description: 'Default cash payment method',
//   //           is_active: true,
//   //           created_at: new Date()
//   //         }
//   //       });
//   //     }
      
//   //     paymentMethodId = defaultMethod.id;
      
//   //     if (!paymentMethodId || typeof paymentMethodId !== 'string') {
//   //       throw new Error(`Invalid payment method ID generated: ${paymentMethodId}`);
//   //     }
//   //   }
    
//   //   // Verify payment method exists
//   //   const paymentMethodExists = await prisma.payment_methods.findUnique({
//   //     where: { id: paymentMethodId }
//   //   });
    
//   //   if (!paymentMethodExists) {
//   //     throw new Error(`Payment method with ID ${paymentMethodId} does not exist`);
//   //   }

//   //   const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

//   //   if (isFirstPayment) {
//   //     if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
//   //       throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
//   //     }

//   //     const dob = new Date(data.user_date_of_birth);
//   //     const today = new Date();
//   //     let age = today.getFullYear() - dob.getFullYear();
//   //     const monthDiff = today.getMonth() - dob.getMonth();
//   //     if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
//   //       age--;
//   //     }

//   //     await devicesService.updateDevice(device.id!, {
//   //       user_name: data.user_name,
//   //       user_gender: data.user_gender,
//   //       user_date_of_birth: dob,
//   //       user_age: age,
//   //       user_phone: data.user_phone,
//   //       user_id: data.user_id,
//   //       device_price: pricing.price,
//   //       registered: true,
//   //       registered_at: new Date()
//   //     });
//   //   }

//   //   const currentPaid = toNumber(device.amount_paid || 0);
//   //   const remainingBalance = pricing.price - currentPaid;
    
//   //   if (data.payment_amount > remainingBalance) {
//   //     throw new Error(
//   //       `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
//   //     );
//   //   }

//   //   const sessionDays = this.calculateSessionDays(data.payment_amount);

//   //   const payment = await prisma.payments.create({
//   //     data: {
//   //       android_id: data.android_id,
//   //       amount: data.payment_amount,
//   //       payment_method_id: paymentMethodId,
//   //       transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
//   //       session_days: sessionDays,
//   //       status: 'pending',
//   //       created_at: new Date(),
//   //       updated_at: new Date()
//   //     }
//   //   });

//   //   const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//   //   // 🔥 CRITICAL FIX: Update device with new amount_paid immediately
//   //   const newAmountPaid = currentPaid + data.payment_amount;
//   //   const newRemainingBalance = pricing.price - newAmountPaid;
    
//   //   await devicesService.updateDevice(device.id!, {
//   //     amount_paid: newAmountPaid,
//   //     remaining_balance: Math.max(0, newRemainingBalance),
//   //     days_remaining: (device.days_remaining || 0) + sessionDays,
//   //     updated_at: new Date()
//   //   });

//   //   return {
//   //     ...payment,
//   //     unlockCode: unlockCode.code,
//   //     sessionDays,
//   //     expiresAt: unlockCode.expires_at,
//   //     isFirstPayment,
//   //     userRegistered: isFirstPayment,
//   //     newAmountPaid,
//   //     remainingBalance: newRemainingBalance,
//   //     message: isFirstPayment 
//   //       ? `First payment created. User registered. Device updated. Unlock code generated with ${sessionDays} days validity.`
//   //       : `Payment created. Device updated. Unlock code generated with ${sessionDays} days validity.`
//   //   };
//   // },


// // Add this method to paymentService







// // async createPayment(data: {
// //   android_id: string;
// //   payment_amount: number;
// //   payment_method_id?: string;
// //   user_name?: string;
// //   user_gender?: 'male' | 'female' | 'other';
// //   user_date_of_birth?: string | Date;
// //   user_phone?: string;
// //   user_id?: string;
// //   auto_complete?: boolean;
// // }) {
// //   const { device, pricing } = await this.getDevicePrice(data.android_id);
  
// //   if (!pricing) {
// //     throw new Error('No pricing available for this device');
// //   }

// //   let paymentMethodId = data.payment_method_id;
// //   let autoComplete = data.auto_complete ?? true;

// //   if (!paymentMethodId) {
// //     let defaultMethod = await prisma.payment_methods.findFirst({
// //       where: { 
// //         name: 'Cash',
// //         is_active: true 
// //       }
// //     });
    
// //     if (!defaultMethod) {
// //       defaultMethod = await prisma.payment_methods.create({
// //         data: {
// //           name: 'Cash',
// //           type: 'cash',
// //           description: 'Default cash payment method',
// //           is_active: true,
// //           created_at: new Date()
// //         }
// //       });
// //     }
    
// //     paymentMethodId = defaultMethod.id;
// //     autoComplete = true;
// //   }
  
// //   const paymentMethod = await prisma.payment_methods.findUnique({
// //     where: { id: paymentMethodId }
// //   });
  
// //   if (!paymentMethod) {
// //     throw new Error(`Payment method with ID ${paymentMethodId} does not exist`);
// //   }

// //   const isFirstPayment = !device.user_name || toNumber(device.amount_paid || 0) === 0;

// //   if (isFirstPayment) {
// //     if (!data.user_name || !data.user_gender || !data.user_date_of_birth || !data.user_phone || !data.user_id) {
// //       throw new Error('First payment requires: user_name, user_gender, user_date_of_birth, user_phone, user_id');
// //     }

// //     const dob = new Date(data.user_date_of_birth);
// //     const today = new Date();
// //     let age = today.getFullYear() - dob.getFullYear();
// //     const monthDiff = today.getMonth() - dob.getMonth();
// //     if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
// //       age--;
// //     }

// //     await devicesService.updateDevice(device.id!, {
// //       user_name: data.user_name,
// //       user_gender: data.user_gender,
// //       user_date_of_birth: dob,
// //       user_age: age,
// //       user_phone: data.user_phone,
// //       user_id: data.user_id,
// //       device_price: pricing.price,
// //       registered: true,
// //       registered_at: new Date()
// //     });
// //   }

// //   const currentPaid = toNumber(device.amount_paid || 0);
// //   const remainingBalance = pricing.price - currentPaid;
  
// //   if (data.payment_amount > remainingBalance) {
// //     throw new Error(
// //       `Payment amount ($${data.payment_amount}) exceeds remaining balance ($${remainingBalance.toFixed(2)})`
// //     );
// //   }

// //   const sessionDays = this.calculateSessionDays(data.payment_amount);

// //   const payment = await prisma.payments.create({
// //     data: {
// //       android_id: data.android_id,
// //       amount: data.payment_amount,
// //       payment_method_id: paymentMethodId,
// //       transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
// //       session_days: sessionDays,
// //       status: autoComplete ? 'completed' : 'pending',
// //       processed_at: autoComplete ? new Date() : null,
// //       created_at: new Date(),
// //       updated_at: new Date()
// //     }
// //   });

// //   const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

// //   // 🔥 CRITICAL FIX: Update ALL balance fields
// //   const newAmountPaid = currentPaid + data.payment_amount;
// //   const newRemainingBalance = pricing.price - newAmountPaid;
// //   const isFullyPaid = newRemainingBalance <= 0;
  
// //   await devicesService.updateDevice(device.id!, {
// //     amount_paid: newAmountPaid,
// //     remaining_balance: Math.max(0, newRemainingBalance),
// //     balance: Math.max(0, newRemainingBalance), // ← THIS WAS MISSING
// //     days_remaining: (device.days_remaining || 0) + sessionDays,
// //     is_locked: false,
// //     is_permanent_unlock: isFullyPaid,
// //     updated_at: new Date()
// //   });

// //   // Generate permanent unlock code and token if fully paid
// //   let permanentUnlockCode = null;
// //   let deviceToken = null;
  
// //   if (isFullyPaid) {
// //     const permCode = await this.createUnlockCode(device.id!, 0, 'permanent');
// //     permanentUnlockCode = permCode.code;
    
// //     const token = await devicesService.generateDeviceToken(data.android_id);
// //     deviceToken = {
// //       token: token.token,
// //       expires: token.expires
// //     };
// //   }

// //   return {
// //     ...payment,
// //     unlockCode: unlockCode.code,
// //     permanentUnlockCode,
// //     deviceToken,
// //     sessionDays,
// //     expiresAt: unlockCode.expires_at,
// //     isFirstPayment,
// //     userRegistered: isFirstPayment,
// //     newAmountPaid,
// //     remainingBalance: Math.max(0, newRemainingBalance),
// //     isFullyPaid,
// //     message: isFullyPaid
// //       ? `🎉 DEVICE FULLY PAID! Unlocked permanently.`
// //       : isFirstPayment 
// //         ? `First payment completed. User registered. Device updated. Unlock code generated with ${sessionDays} days validity.`
// //         : `Payment completed. Device updated. Unlock code generated with ${sessionDays} days validity.`
// //   };
// // },


// // services/paymentService.ts - FIXED WITH IDEMPOTENCY

// async createPayment(data: {
//   android_id: string;
//   payment_amount: number;
//   payment_method_id?: string;
//   user_name?: string;
//   user_gender?: 'male' | 'female' | 'other';
//   user_date_of_birth?: string | Date;
//   user_phone?: string;
//   user_id?: string;
//   auto_complete?: boolean;
//   idempotency_key?: string; // NEW: Optional unique key to prevent duplicates
// }) {
//   const { device, pricing } = await this.getDevicePrice(data.android_id);
  
//   if (!pricing) {
//     throw new Error('No pricing available for this device');
//   }

//   // 🔥 NEW: Check for duplicate payment using idempotency key
//   if (data.idempotency_key) {
//     const existingPayment = await prisma.payments.findFirst({
//       where: {
//         android_id: data.android_id,
//         amount: data.payment_amount,
//         transaction_id: { contains: data.idempotency_key }
//       }
//     });

//     if (existingPayment) {
//       console.log('⚠️ DUPLICATE PAYMENT DETECTED - RETURNING EXISTING');
//       return {
//         ...existingPayment,
//         message: 'Payment already exists (duplicate prevented)',
//         isDuplicate: true
//       };
//     }
//   }

//   // 🔥 NEW: Check for recent duplicate (same amount, same device, within last 5 minutes)
//   const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
//   const recentDuplicate = await prisma.payments.findFirst({
//     where: {
//       android_id: data.android_id,
//       amount: data.payment_amount,
//       created_at: { gte: fiveMinutesAgo },
//       status: { in: ['pending', 'completed'] }
//     },
//     orderBy: { created_at: 'desc' }
//   });

//   if (recentDuplicate) {
//     console.log('⚠️ RECENT DUPLICATE PAYMENT DETECTED');
//     return {
//       ...recentDuplicate,
//       message: 'Payment already created within last 5 minutes (duplicate prevented)',
//       isDuplicate: true
//     };
//   }

//   let paymentMethodId = data.payment_method_id;
//   let autoComplete = data.auto_complete ?? true;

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
//     autoComplete = true;
//   }
  
//   const paymentMethod = await prisma.payment_methods.findUnique({
//     where: { id: paymentMethodId }
//   });
  
//   if (!paymentMethod) {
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

//   // 🔥 NEW: Generate unique transaction ID with idempotency key
//   const transactionId = data.idempotency_key 
//     ? `TXN-${Date.now()}-${data.idempotency_key}`
//     : `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

//   const payment = await prisma.payments.create({
//     data: {
//       android_id: data.android_id,
//       amount: data.payment_amount,
//       payment_method_id: paymentMethodId,
//       transaction_id: transactionId,
//       session_days: sessionDays,
//       status: autoComplete ? 'completed' : 'pending',
//       processed_at: autoComplete ? new Date() : null,
//       created_at: new Date(),
//       updated_at: new Date()
//     }
//   });

//   const unlockCode = await this.createUnlockCode(device.id!, sessionDays, 'temporary');

//   const newAmountPaid = currentPaid + data.payment_amount;
//   const newRemainingBalance = pricing.price - newAmountPaid;
//   const isFullyPaid = newRemainingBalance <= 0;
  
//   await devicesService.updateDevice(device.id!, {
//     amount_paid: newAmountPaid,
//     remaining_balance: Math.max(0, newRemainingBalance),
//     balance: Math.max(0, newRemainingBalance),
//     days_remaining: (device.days_remaining || 0) + sessionDays,
//     is_locked: false,
//     is_permanent_unlock: isFullyPaid,
//     updated_at: new Date()
//   });

//   let permanentUnlockCode = null;
//   let deviceToken = null;
  
//   if (isFullyPaid) {
//     const permCode = await this.createUnlockCode(device.id!, 0, 'permanent');
//     permanentUnlockCode = permCode.code;
    
//     const token = await devicesService.generateDeviceToken(data.android_id);
//     deviceToken = {
//       token: token.token,
//       expires: token.expires
//     };
//   }

//   return {
//     ...payment,
//     unlockCode: unlockCode.code,
//     permanentUnlockCode,
//     deviceToken,
//     sessionDays,
//     expiresAt: unlockCode.expires_at,
//     isFirstPayment,
//     userRegistered: isFirstPayment,
//     newAmountPaid,
//     remainingBalance: Math.max(0, newRemainingBalance),
//     isFullyPaid,
//     isDuplicate: false,
//     message: isFullyPaid
//       ? `DEVICE FULLY PAID! Unlocked permanently.`
//       : isFirstPayment 
//         ? `First payment completed. User registered. Device updated. Unlock code generated with ${sessionDays} days validity.`
//         : `Payment completed. Device updated. Unlock code generated with ${sessionDays} days validity.`
//   };
// },


// async getPayments() {
//     return await prisma.payments.findMany({
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async getPaymentById(id: string) {
//     return await prisma.payments.findUnique({
//       where: { id },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       }
//     });
//   },

//   async getPaymentsByAndroidId(androidId: string) {
//     return await prisma.payments.findMany({
//       where: { android_id: androidId },
//       include: {
//         payment_methods_payments_payment_method_idTopayment_methods: true,
//         payment_plans: true
//       },
//       orderBy: { created_at: 'desc' }
//     });
//   },

//   async updatePayment(id: string, data: any) {
//     return await prisma.payments.update({
//       where: { id },
//       data: {
//         ...data,
//         updated_at: new Date()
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
//         updated_at: new Date()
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
//           updated_at: new Date()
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
//             remainingBalance: 0
//           };
//         }

//         return {
//           ...updatedPayment,
//           message: `Payment successful. ${sessionDays} days added. Balance remaining: $${remainingBalance.toFixed(2)}`,
//           sessionDays: totalDays,
//           remainingBalance: remainingBalance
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
//         is_used: false
//       }
//     });

//     if (!unlockCode) {
//       return {
//         valid: false,
//         message: 'Invalid or already used unlock code'
//       };
//     }

//     if (unlockCode.code_type === 'temporary' && unlockCode.expires_at) {
//       if (new Date() > unlockCode.expires_at) {
//         return {
//           valid: false,
//           message: 'Unlock code has expired'
//         };
//       }
//     }

//     await prisma.unlock_codes.update({
//       where: { id: unlockCode.id },
//       data: {
//         is_used: true,
//         used_at: new Date()
//       }
//     });

//     return {
//       valid: true,
//       message: 'Unlock code verified successfully',
//       codeType: unlockCode.code_type,
//       daysValid: unlockCode.days_valid,
//       expiresAt: unlockCode.expires_at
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
//       failedPayments
//     ] = await Promise.all([
//       prisma.payments.count(),
//       prisma.payments.count({ where: { status: 'completed' } }),
//       prisma.payments.count({ where: { status: 'pending' } }),
//       prisma.payments.count({ where: { status: 'failed' } })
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
//       prisma.unlock_codes.count({ where: { code_type: 'permanent' } })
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
//         permanent: permanentUnlockCodes
//       },
//       defaultRate: parseFloat(defaultRate.toFixed(2)),
//       ratePerDay: 20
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
//         errorsCount: errors.length
//       }
//     };
//   }
// };