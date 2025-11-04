// import { PrismaClient } from '../generated/prisma/index.js';
// import crypto from 'crypto';
// import bcrypt from 'bcrypt';

// const prisma = new PrismaClient();

// export const devicesService = {
//   // Create a new device
//   async createDevice(data: any) {
//     const newDevice = await prisma.devices.create({
//       data: {
//         ...data,
//         created_at: new Date(),
//         updated_at: new Date(),
//         last_seen: new Date(),
//       },
//     });
    
//     return newDevice;
//   },

//   // Get all devices
//   async getDevices() {
//     return await prisma.devices.findMany({
//       orderBy: {
//         created_at: 'desc',
//       },
//     });
//   },

//   // Get device by ID
//   async getDeviceById(id: string) {
//     return await prisma.devices.findUnique({
//       where: { id },
//     });
//   },

//   // Get device by Android ID
//   async getDeviceByAndroidId(androidId: string) {
//     return await prisma.devices.findUnique({
//       where: { android_id: androidId },
//     });
//   },

//   // Update device
//   async updateDevice(id: string, data: any) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { id },
//         data: {
//           ...data,
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Delete device
//   async deleteDevice(id: string) {
//     try {
//       await prisma.devices.delete({
//         where: { id },
//       });
//       return true;
//     } catch (error) {
//       return false;
//     }
//   },

//   // Update device status
//   async updateDeviceStatus(androidId: string, statusData: {
//     is_online?: boolean;
//     is_locked?: boolean;
//     is_blocked?: boolean;
//     is_permanent_unlock?: boolean;
//     last_seen?: Date;
//     last_latitude?: number;
//     last_longitude?: number;
//   }) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           ...statusData,
//           last_seen: new Date(),
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // ✅ GENERATE DEVICE TOKEN
//   async generateDeviceToken(androidId: string) {
//     const device = await this.getDeviceByAndroidId(androidId);
//     if (!device) {
//       throw new Error('Device not found');
//     }

//     // Generate a random token
//     const token = crypto.randomBytes(32).toString('hex');
    
//     // Generate a salt and hash the token
//     const salt = await bcrypt.genSalt(10);
//     const tokenHash = await bcrypt.hash(token, salt);

//     // Token expires in 30 days
//     const expiresAt = new Date();
//     expiresAt.setDate(expiresAt.getDate() + 30);

//     // Save token to database
//     await prisma.devices.update({
//       where: { android_id: androidId },
//       data: {
//         device_token_hash: tokenHash,
//         token_salt: salt,
//         token_expires: expiresAt,
//         last_token_used_at: new Date(),
//         updated_at: new Date(),
//       },
//     });

//     return {
//       token, // Return the plain token to user (only time they'll see it)
//       expires: expiresAt,
//     };
//   },

//   // ✅ VERIFY DEVICE TOKEN
//   async verifyDeviceToken(androidId: string, token: string) {
//     const device = await this.getDeviceByAndroidId(androidId);
    
//     if (!device) {
//       return {
//         valid: false,
//         reason: 'Device not found',
//         device: null,
//       };
//     }

//     if (!device.device_token_hash) {
//       return {
//         valid: false,
//         reason: 'No token set for this device',
//         device: null,
//       };
//     }

//     // Check if token has expired
//     if (device.token_expires && new Date() > device.token_expires) {
//       return {
//         valid: false,
//         reason: 'Token has expired',
//         device: null,
//       };
//     }

//     // Verify the token
//     const isValid = await bcrypt.compare(token, device.device_token_hash);

//     if (!isValid) {
//       return {
//         valid: false,
//         reason: 'Invalid token',
//         device: null,
//       };
//     }

//     // Update last token used time
//     await prisma.devices.update({
//       where: { android_id: androidId },
//       data: {
//         last_token_used_at: new Date(),
//         last_seen: new Date(),
//         updated_at: new Date(),
//       },
//     });

//     return {
//       valid: true,
//       reason: 'Token verified successfully',
//       device,
//     };
//   },

//   // Get device by IMEI
//   async getDeviceByImei(imei: string) {
//     return await prisma.devices.findFirst({
//       where: {
//         OR: [
//           { imei1: imei },
//           { imei2: imei },
//         ],
//       },
//     });
//   },

//   // Get device by serial number
//   async getDeviceBySerialNumber(serialNumber: string) {
//     return await prisma.devices.findFirst({
//       where: { serial_number: serialNumber },
//     });
//   },

//   // Get online devices
//   async getOnlineDevices() {
//     return await prisma.devices.findMany({
//       where: { is_online: true },
//     });
//   },

//   // Get locked devices
//   async getLockedDevices() {
//     return await prisma.devices.findMany({
//       where: { is_locked: true },
//     });
//   },

//   // Get devices with low balance
//   async getDevicesWithLowBalance(threshold: number = 0) {
//     return await prisma.devices.findMany({
//       where: {
//         balance: {
//           lte: threshold,
//           not: null,
//         },
//       },
//     });
//   },

//   // Update device location
//   async updateDeviceLocation(androidId: string, latitude: number, longitude: number) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           last_latitude: latitude,
//           last_longitude: longitude,
//           last_seen: new Date(),
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Register device
//   async registerDevice(androidId: string, registrationData: {
//     registered: boolean;
//     registered_at: Date;
//     registration_method?: string;
//   }) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           ...registrationData,
//           registered: true,
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Reset device token
//   async resetDeviceToken(androidId: string, tokenData: {
//     device_token_hash?: string;
//     token_salt?: string;
//     token_expires?: Date;
//   }) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           ...tokenData,
//           last_token_used_at: new Date(),
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Update device balance
//   async updateDeviceBalance(androidId: string, newBalance: number) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           balance: newBalance,
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Bulk update device status
//   async bulkUpdateDeviceStatus(deviceIds: string[], statusData: any) {
//     const results = [];
    
//     for (const id of deviceIds) {
//       const device = await this.updateDevice(id, {
//         ...statusData,
//         updated_at: new Date(),
//       });
//       if (device) {
//         results.push(device);
//       }
//     }
    
//     return results;
//   },

//   // Search devices
//   async searchDevices(searchTerm: string) {
//     const term = searchTerm.toLowerCase();
    
//     return await prisma.devices.findMany({
//       where: {
//         OR: [
//           { android_id: { contains: term, mode: 'insensitive' } },
//           { device_model: { contains: term, mode: 'insensitive' } },
//           { manufacturer: { contains: term, mode: 'insensitive' } },
//           { phone_number_1: { contains: term, mode: 'insensitive' } },
//           { phone_number_2: { contains: term, mode: 'insensitive' } },
//           { serial_number: { contains: term, mode: 'insensitive' } },
//           { imei1: { contains: term, mode: 'insensitive' } },
//           { imei2: { contains: term, mode: 'insensitive' } },
//         ],
//       },
//     });
//   },

//   // Get device statistics
//   async getDeviceStatistics() {
//     const [
//       totalDevices,
//       onlineDevices,
//       lockedDevices,
//       blockedDevices,
//       registeredDevices,
//     ] = await Promise.all([
//       prisma.devices.count(),
//       prisma.devices.count({ where: { is_online: true } }),
//       prisma.devices.count({ where: { is_locked: true } }),
//       prisma.devices.count({ where: { is_blocked: true } }),
//       prisma.devices.count({ where: { registered: true } }),
//     ]);
    
//     return {
//       totalDevices,
//       onlineDevices,
//       offlineDevices: totalDevices - onlineDevices,
//       lockedDevices,
//       unlockedDevices: totalDevices - lockedDevices,
//       blockedDevices,
//       registeredDevices,
//       unregisteredDevices: totalDevices - registeredDevices,
//     };
//   },

//   // Clean up old devices
//   async cleanupOldDevices() {
//     const oneWeekAgo = new Date();
//     oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
//     const result = await prisma.devices.deleteMany({
//       where: {
//         last_seen: {
//           lt: oneWeekAgo,
//         },
//       },
//     });
    
//     return result.count;
//   },
// };















// // services/devicesService.ts
// import { PrismaClient } from '../generated/prisma/index.js';
// import crypto from 'crypto';
// import bcrypt from 'bcrypt';

// const prisma = new PrismaClient();

// const toNumber = (value: any): number => {
//   if (typeof value === 'number') return value;
//   if (value && typeof value.toNumber === 'function') return value.toNumber();
//   return parseFloat(value?.toString() || '0');
// };

// const calculateAge = (dateOfBirth: Date): number => {
//   const today = new Date();
//   let age = today.getFullYear() - dateOfBirth.getFullYear();
//   const monthDiff = today.getMonth() - dateOfBirth.getMonth();
//   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
//     age--;
//   }
//   return age;
// };

// export const devicesService = {
//   // Create a new device with user info
//   async createDevice(data: any) {
//     // Calculate age if date of birth is provided
//     let age = null;
//     if (data.user_date_of_birth) {
//       const dob = new Date(data.user_date_of_birth);
//       age = calculateAge(dob);
//     }

//     const newDevice = await prisma.devices.create({
//       data: {
//         ...data,
//         user_age: age,
//         created_at: new Date(),
//         updated_at: new Date(),
//         last_seen: new Date(),
//         token_usage_count: 0,
//       },
//     });
    
//     return newDevice;
//   },

//   // Get all devices with calculated remaining balance
//   async getDevices() {
//     const devices = await prisma.devices.findMany({
//       orderBy: {
//         created_at: 'desc',
//       },
//     });

//     // Calculate remaining balance for each device
//     return devices.map(device => ({
//       ...device,
//       balance: toNumber(device.balance),
//       device_price: toNumber(device.device_price),
//       amount_paid: toNumber(device.amount_paid),
//       remaining_balance: device.device_price 
//         ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
//         : null,
//       token_usage_count: device.token_usage_count || 0,
//     }));
//   },

//   // Get device by ID
//   async getDeviceById(id: string) {
//     const device = await prisma.devices.findUnique({
//       where: { id },
//     });

//     if (!device) return null;

//     return {
//       ...device,
//       balance: toNumber(device.balance),
//       device_price: toNumber(device.device_price),
//       amount_paid: toNumber(device.amount_paid),
//       remaining_balance: device.device_price 
//         ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
//         : null,
//       token_usage_count: device.token_usage_count || 0,
//     };
//   },

//   // Get device by Android ID
//   async getDeviceByAndroidId(androidId: string) {
//     const device = await prisma.devices.findUnique({
//       where: { android_id: androidId },
//     });

//     if (!device) return null;

//     return {
//       ...device,
//       balance: toNumber(device.balance),
//       device_price: toNumber(device.device_price),
//       amount_paid: toNumber(device.amount_paid),
//       remaining_balance: device.device_price 
//         ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
//         : null,
//       token_usage_count: device.token_usage_count || 0,
//     };
//   },

//   // Update device
//   async updateDevice(id: string, data: any) {
//     try {
//       // Calculate age if date of birth is updated
//       if (data.user_date_of_birth) {
//         const dob = new Date(data.user_date_of_birth);
//         data.user_age = calculateAge(dob);
//       }

//       const updatedDevice = await prisma.devices.update({
//         where: { id },
//         data: {
//           ...data,
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Delete device
//   async deleteDevice(id: string) {
//     try {
//       await prisma.devices.delete({
//         where: { id },
//       });
//       return true;
//     } catch (error) {
//       return false;
//     }
//   },

//   // NEW: Activate/Deactivate device
//   async toggleDeviceActive(androidId: string, isActive: boolean) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           is_active: isActive,
//           is_locked: !isActive, // Lock if deactivated
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // Update device status
//   async updateDeviceStatus(androidId: string, statusData: {
//     is_online?: boolean;
//     is_locked?: boolean;
//     is_blocked?: boolean;
//     is_permanent_unlock?: boolean;
//     is_active?: boolean;
//     last_seen?: Date;
//     last_latitude?: number;
//     last_longitude?: number;
//   }) {
//     try {
//       const updatedDevice = await prisma.devices.update({
//         where: { android_id: androidId },
//         data: {
//           ...statusData,
//           last_seen: new Date(),
//           updated_at: new Date(),
//         },
//       });
//       return updatedDevice;
//     } catch (error) {
//       return null;
//     }
//   },

//   // GENERATE DEVICE TOKEN (with usage tracking)
//   async generateDeviceToken(androidId: string) {
//     const device = await this.getDeviceByAndroidId(androidId);
//     if (!device) {
//       throw new Error('Device not found');
//     }

//     const token = crypto.randomBytes(32).toString('hex');
//     const salt = await bcrypt.genSalt(10);
//     const tokenHash = await bcrypt.hash(token, salt);

//     const expiresAt = new Date();
//     expiresAt.setDate(expiresAt.getDate() + 30);

//     await prisma.devices.update({
//       where: { android_id: androidId },
//       data: {
//         device_token_hash: tokenHash,
//         token_salt: salt,
//         token_expires: expiresAt,
//         last_token_used_at: new Date(),
//         token_usage_count: (device.token_usage_count || 0) + 1,
//         updated_at: new Date(),
//       },
//     });

//     return {
//       token,
//       expires: expiresAt,
//     };
//   },

//   // VERIFY DEVICE TOKEN (with usage tracking)
//   async verifyDeviceToken(androidId: string, token: string) {
//     const device = await this.getDeviceByAndroidId(androidId);
    
//     if (!device) {
//       return {
//         valid: false,
//         reason: 'Device not found',
//         device: null,
//       };
//     }

//     if (!device.device_token_hash) {
//       return {
//         valid: false,
//         reason: 'No token set for this device',
//         device: null,
//       };
//     }

//     if (device.token_expires && new Date() > device.token_expires) {
//       return {
//         valid: false,
//         reason: 'Token has expired',
//         device: null,
//       };
//     }

//     const isValid = await bcrypt.compare(token, device.device_token_hash);

//     if (!isValid) {
//       return {
//         valid: false,
//         reason: 'Invalid token',
//         device: null,
//       };
//     }

//     // Update token usage
//     await prisma.devices.update({
//       where: { android_id: androidId },
//       data: {
//         last_token_used_at: new Date(),
//         last_seen: new Date(),
//         token_usage_count: (device.token_usage_count || 0) + 1,
//         updated_at: new Date(),
//       },
//     });

//     return {
//       valid: true,
//       reason: 'Token verified successfully',
//       device,
//     };
//   },

//   // Get online devices
//   async getOnlineDevices() {
//     return await prisma.devices.findMany({
//       where: { 
//         is_online: true,
//         is_active: true,
//       },
//     });
//   },

//   // Get locked devices
//   async getLockedDevices() {
//     return await prisma.devices.findMany({
//       where: { is_locked: true },
//     });
//   },

//   // Get active devices
//   async getActiveDevices() {
//     return await prisma.devices.findMany({
//       where: { is_active: true },
//     });
//   },

//   // Search devices
//   async searchDevices(searchTerm: string) {
//     const term = searchTerm.toLowerCase();
    
//     return await prisma.devices.findMany({
//       where: {
//         OR: [
//           { android_id: { contains: term, mode: 'insensitive' } },
//           { user_name: { contains: term, mode: 'insensitive' } },
//           { device_model: { contains: term, mode: 'insensitive' } },
//           { manufacturer: { contains: term, mode: 'insensitive' } },
//           { phone_number_1: { contains: term, mode: 'insensitive' } },
//           { phone_number_2: { contains: term, mode: 'insensitive' } },
//           { serial_number: { contains: term, mode: 'insensitive' } },
//           { imei1: { contains: term, mode: 'insensitive' } },
//           { imei2: { contains: term, mode: 'insensitive' } },
//         ],
//       },
//     });
//   },

//   // NEW: Enhanced device statistics
//   async getDeviceStatistics() {
//     const [
//       totalDevices,
//       onlineDevices,
//       lockedDevices,
//       blockedDevices,
//       registeredDevices,
//       activeDevices,
//       fullyPaidDevices,
//     ] = await Promise.all([
//       prisma.devices.count(),
//       prisma.devices.count({ where: { is_online: true } }),
//       prisma.devices.count({ where: { is_locked: true } }),
//       prisma.devices.count({ where: { is_blocked: true } }),
//       prisma.devices.count({ where: { registered: true } }),
//       prisma.devices.count({ where: { is_active: true } }),
//       prisma.devices.count({ where: { is_permanent_unlock: true } }),
//     ]);

//     // Calculate devices with payments
//     const devicesWithPayments = await prisma.devices.count({
//       where: {
//         amount_paid: {
//           gt: 0
//         }
//       }
//     });

//     // Get all devices for detailed calculations
//     const allDevices = await prisma.devices.findMany();
    
//     let totalTokenUsage = 0;
//     let totalRemainingBalance = 0;
//     let totalDevicePrice = 0;
//     let totalAmountPaid = 0;

//     allDevices.forEach(device => {
//       totalTokenUsage += device.token_usage_count || 0;
//       if (device.device_price) {
//         totalDevicePrice += toNumber(device.device_price);
//         totalAmountPaid += toNumber(device.amount_paid || 0);
//         totalRemainingBalance += toNumber(device.device_price) - toNumber(device.amount_paid || 0);
//       }
//     });

//     // Calculate percentages
//     const activePercentage = totalDevices > 0 ? (activeDevices / totalDevices) * 100 : 0;
//     const buyingPercentage = totalDevices > 0 ? (devicesWithPayments / totalDevices) * 100 : 0;
//     const fullyPaidPercentage = totalDevices > 0 ? (fullyPaidDevices / totalDevices) * 100 : 0;
    
//     return {
//       totalDevices,
//       activeDevices,
//       inactiveDevices: totalDevices - activeDevices,
//       onlineDevices,
//       offlineDevices: totalDevices - onlineDevices,
//       lockedDevices,
//       unlockedDevices: totalDevices - lockedDevices,
//       blockedDevices,
//       registeredDevices,
//       unregisteredDevices: totalDevices - registeredDevices,
//       fullyPaidDevices,
//       devicesWithPayments,
//       devicesWithoutPayments: totalDevices - devicesWithPayments,
      
//       // Percentages
//       activePercentage: parseFloat(activePercentage.toFixed(2)),
//       buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
//       fullyPaidPercentage: parseFloat(fullyPaidPercentage.toFixed(2)),
      
//       // Financial Summary
//       totalDevicePrice: parseFloat(totalDevicePrice.toFixed(2)),
//       totalAmountPaid: parseFloat(totalAmountPaid.toFixed(2)),
//       totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
      
//       // Token Usage
//       totalTokenUsage,
//       averageTokenUsagePerDevice: totalDevices > 0 
//         ? parseFloat((totalTokenUsage / totalDevices).toFixed(2))
//         : 0,
//     };
//   },

//   // Clean up old devices
//   async cleanupOldDevices() {
//     const oneWeekAgo = new Date();
//     oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
//     const result = await prisma.devices.deleteMany({
//       where: {
//         last_seen: {
//           lt: oneWeekAgo,
//         },
//         is_active: false,
//       },
//     });
    
//     return result.count;
//   },
// };













// services/devicesService.ts
import { PrismaClient } from '../generated/prisma/index.js';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { geocodingService } from './geocodingService.js';

const prisma = new PrismaClient();

const toNumber = (value: any): number => {
  if (typeof value === 'number') return value;
  if (value && typeof value.toNumber === 'function') return value.toNumber();
  return parseFloat(value?.toString() || '0');
};

const calculateAge = (dateOfBirth: Date): number => {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  return age;
};

export const devicesService = {
  // Create a new device with user info
  // async createDevice(data: any) {
  //   let age = null;
  //   if (data.user_date_of_birth) {
  //     const dob = new Date(data.user_date_of_birth);
  //     age = calculateAge(dob);
  //   }

  //   const newDevice = await prisma.devices.create({
  //     data: {
  //       ...data,
  //       user_age: age,
  //       created_at: new Date(),
  //       updated_at: new Date(),
  //       last_seen: new Date(),
  //       token_usage_count: 0,
  //     },
  //   });
    
  //   return newDevice;
  // },






// In devicesService.ts - Fix the createDevice method
async createDevice(data: any) {
  let age = null;
  if (data.user_date_of_birth) {
    const dob = new Date(data.user_date_of_birth);
    age = calculateAge(dob);
  }

  // Ensure proper balance calculation
  const devicePrice = toNumber(data.device_price || 0);
  const amountPaid = toNumber(data.amount_paid || 0);
  const remainingBalance = Math.max(0, devicePrice - amountPaid);

  const newDevice = await prisma.devices.create({
    data: {
      ...data,
      user_age: age,
      device_price: devicePrice,
      amount_paid: amountPaid,
      remaining_balance: remainingBalance,
      balance: remainingBalance, // Make sure balance is set
      created_at: new Date(),
      updated_at: new Date(),
      last_seen: new Date(),
      token_usage_count: 0,
    },
  });
  
  return newDevice;
},





  // Get all devices with latest status updates
  // async getDevices() {
  //   const devices = await prisma.devices.findMany({
  //     include: {
  //       device_status_updates: {
  //         orderBy: { created_at: 'desc' },
  //         take: 1,
  //       },
  //       device_locations: {
  //         orderBy: { created_at: 'desc' },
  //         take: 1,
  //       },
  //     },
  //     orderBy: {
  //       created_at: 'desc',
  //     },
  //   });

  //   return devices.map(device => {
  //     const latestStatus = device.device_status_updates[0];
  //     const latestLocation = device.device_locations[0];
      
  //     return {
  //       ...device,
  //       balance: toNumber(device.balance),
  //       device_price: toNumber(device.device_price),
  //       amount_paid: toNumber(device.amount_paid),
  //       remaining_balance: device.device_price 
  //         ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
  //         : null,
  //       token_usage_count: device.token_usage_count || 0,
  //       // Add status fields
  //       battery_level: latestStatus?.battery_level || null,
  //       battery_status: latestStatus?.battery_status || null,
  //       mac_address: latestStatus?.mac_address || null,
  //       uptime: latestStatus?.uptime || null,
  //       installed_apps_count: latestStatus?.installed_apps_count || null,
  //       user_accounts_count: latestStatus?.user_accounts_count || null,
  //       // Add location fields
  //       ip_address: latestLocation?.ip_address || null,
  //       network_operator: latestLocation?.network_operator || null,
  //       network_type: latestLocation?.network_type || null,
  //       location_accuracy: latestLocation?.location_accuracy || null,
  //       device_status_updates: undefined, // Remove nested data
  //       device_locations: undefined,
  //     };
  //   });
  // },





async getDevices() {
  const devices = await prisma.devices.findMany({
    include: {
      device_status_updates: {
        orderBy: { created_at: 'desc' },
        take: 1,
      },
      device_locations: {
        orderBy: { created_at: 'desc' },
        take: 1,
      },
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  return devices.map(device => {
    const latestStatus = device.device_status_updates[0];
    const latestLocation = device.device_locations[0];
    
    // Calculate if device is currently online (last seen within 5 minutes)
    const lastSeen = device.last_seen ? new Date(device.last_seen) : new Date(0);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const isCurrentlyOnline = lastSeen > fiveMinutesAgo;
    
    // Calculate remaining balance properly
    const devicePrice = toNumber(device.device_price || 0);
    const amountPaid = toNumber(device.amount_paid || 0);
    const remainingBalance = Math.max(0, devicePrice - amountPaid);
    
    return {
      ...device,
      balance: remainingBalance, // Use calculated balance
      device_price: devicePrice,
      amount_paid: amountPaid,
      remaining_balance: remainingBalance,
      is_online: isCurrentlyOnline, // Real-time online status
      token_usage_count: device.token_usage_count || 0,
      battery_level: latestStatus?.battery_level || null,
      battery_status: latestStatus?.battery_status || null,
      mac_address: latestStatus?.mac_address || null,
      uptime: latestStatus?.uptime || null,
      installed_apps_count: latestStatus?.installed_apps_count || null,
      user_accounts_count: latestStatus?.user_accounts_count || null,
      ip_address: latestLocation?.ip_address || null,
      network_operator: latestLocation?.network_operator || null,
      network_type: latestLocation?.network_type || null,
      location_accuracy: latestLocation?.location_accuracy || null,
      device_status_updates: undefined,
      device_locations: undefined,
    };
  });
},







  // Get device by ID with status
  async getDeviceById(id: string) {
    const device = await prisma.devices.findUnique({
      where: { id },
      include: {
        device_status_updates: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
        device_locations: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
    });

    if (!device) return null;

    const latestStatus = device.device_status_updates[0];
    const latestLocation = device.device_locations[0];

    return {
      ...device,
      balance: toNumber(device.balance),
      device_price: toNumber(device.device_price),
      amount_paid: toNumber(device.amount_paid),
      remaining_balance: device.device_price 
        ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
        : null,
      token_usage_count: device.token_usage_count || 0,
      battery_level: latestStatus?.battery_level || null,
      battery_status: latestStatus?.battery_status || null,
      mac_address: latestStatus?.mac_address || null,
      ip_address: latestLocation?.ip_address || null,
      network_operator: latestLocation?.network_operator || null,
      network_type: latestLocation?.network_type || null,
      device_status_updates: undefined,
      device_locations: undefined,
    };
  },

  // Get device by Android ID with status
  async getDeviceByAndroidId(androidId: string) {
    const device = await prisma.devices.findUnique({
      where: { android_id: androidId },
      include: {
        device_status_updates: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
        device_locations: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
    });

    if (!device) return null;

    const latestStatus = device.device_status_updates[0];
    const latestLocation = device.device_locations[0];

    return {
      ...device,
      balance: toNumber(device.balance),
      device_price: toNumber(device.device_price),
      amount_paid: toNumber(device.amount_paid),
      remaining_balance: device.device_price 
        ? toNumber(device.device_price) - toNumber(device.amount_paid || 0)
        : null,
      token_usage_count: device.token_usage_count || 0,
      battery_level: latestStatus?.battery_level || null,
      battery_status: latestStatus?.battery_status || null,
      mac_address: latestStatus?.mac_address || null,
      ip_address: latestLocation?.ip_address || null,
      network_operator: latestLocation?.network_operator || null,
      network_type: latestLocation?.network_type || null,
      device_status_updates: undefined,
      device_locations: undefined,
    };
  },

  // Update device
  async updateDevice(id: string, data: any) {
    try {
      if (data.user_date_of_birth) {
        const dob = new Date(data.user_date_of_birth);
        data.user_age = calculateAge(dob);
      }

      const updatedDevice = await prisma.devices.update({
        where: { id },
        data: {
          ...data,
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Delete device
  async deleteDevice(id: string) {
    try {
      await prisma.devices.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  },

  // Activate/Deactivate device
  async toggleDeviceActive(androidId: string, isActive: boolean) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          is_active: isActive,
          is_locked: !isActive,
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Update device status (creates new status update record)
  // async updateDeviceStatus(androidId: string, statusData: {
  //   is_online?: boolean;
  //   is_locked?: boolean;
  //   is_blocked?: boolean;
  //   is_permanent_unlock?: boolean;
  //   is_active?: boolean;
  //   last_seen?: Date;
  //   last_latitude?: number;
  //   last_longitude?: number;
  //   battery_level?: number;
  //   battery_status?: string;
  //   mac_address?: string;
  //   uptime?: number;
  //   ip_address?: string;
  //   network_operator?: string;
  //   network_type?: string;
  //   location_accuracy?: number;
  // }) {
  //   try {
  //     const device = await prisma.devices.findUnique({
  //       where: { android_id: androidId }
  //     });

  //     if (!device) return null;

  //     // Update main device fields
  //     const updatedDevice = await prisma.devices.update({
  //       where: { android_id: androidId },
  //       data: {
  //         is_online: statusData.is_online,
  //         is_locked: statusData.is_locked,
  //         is_blocked: statusData.is_blocked,
  //         is_permanent_unlock: statusData.is_permanent_unlock,
  //         is_active: statusData.is_active,
  //         last_latitude: statusData.last_latitude,
  //         last_longitude: statusData.last_longitude,
  //         last_seen: new Date(),
  //         updated_at: new Date(),
  //       },
  //     });

  //     // Create status update record if battery or other status info provided
  //     if (statusData.battery_level !== undefined || statusData.mac_address) {
  //       await prisma.device_status_updates.create({
  //         data: {
  //           device_id: device.id,
  //           battery_level: statusData.battery_level,
  //           battery_status: statusData.battery_status,
  //           is_online: statusData.is_online,
  //           mac_address: statusData.mac_address,
  //           uptime: statusData.uptime ? BigInt(statusData.uptime) : null,
  //           created_at: new Date(),
  //         },
  //       });
  //     }

  //     // Create location record if location info provided
  //     if (statusData.ip_address || statusData.network_operator) {
  //       await prisma.device_locations.create({
  //         data: {
  //           device_id: device.id,
  //           latitude: statusData.last_latitude,
  //           longitude: statusData.last_longitude,
  //           ip_address: statusData.ip_address,
  //           network_operator: statusData.network_operator,
  //           network_type: statusData.network_type,
  //           location_accuracy: statusData.location_accuracy,
  //           created_at: new Date(),
  //         },
  //       });
  //     }

  //     return updatedDevice;
  //   } catch (error) {
  //     console.error('Error updating device status:', error);
  //     return null;
  //   }
  // },


  // Update device status (creates new status update record)
  async updateDeviceStatus(androidId: string, statusData: {
    is_online?: boolean;
    is_locked?: boolean;
    is_blocked?: boolean;
    is_permanent_unlock?: boolean;
    is_active?: boolean;
    last_seen?: Date;
    last_latitude?: number | string;
    last_longitude?: number | string;
    battery_level?: number;
    battery_status?: string;
    mac_address?: string;
    uptime?: number;
    ip_address?: string;
    network_operator?: string;
    network_type?: string;
    location_accuracy?: number;
  }) {
    try {
      const device = await prisma.devices.findUnique({
        where: { android_id: androidId }
      });

      if (!device) return null;

      // Convert lat/lng to numbers if they're strings
      const latitude = statusData.last_latitude ? parseFloat(statusData.last_latitude.toString()) : undefined;
      const longitude = statusData.last_longitude ? parseFloat(statusData.last_longitude.toString()) : undefined;

      // Update main device fields
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          is_online: statusData.is_online ?? device.is_online,
          is_locked: statusData.is_locked ?? device.is_locked,
          is_blocked: statusData.is_blocked ?? device.is_blocked,
          is_permanent_unlock: statusData.is_permanent_unlock ?? device.is_permanent_unlock,
          is_active: statusData.is_active ?? device.is_active,
          last_latitude: latitude !== undefined ? latitude.toString() : device.last_latitude,
          last_longitude: longitude !== undefined ? longitude.toString() : device.last_longitude,
          last_seen: new Date(),
          updated_at: new Date(),
        },
      });

      // ALWAYS create status update record when we have battery info
      if (statusData.battery_level !== undefined) {
        await prisma.device_status_updates.create({
          data: {
            device_id: device.id,
            battery_level: statusData.battery_level,
            battery_status: statusData.battery_status || 'unknown',
            is_online: statusData.is_online ?? true,
            mac_address: statusData.mac_address,
            uptime: statusData.uptime ? BigInt(statusData.uptime) : null,
            created_at: new Date(),
          },
        });
      }

      // ALWAYS create location record when we have location or network info
      if (statusData.ip_address || statusData.network_operator || latitude !== undefined) {
        await prisma.device_locations.create({
          data: {
            device_id: device.id,
            latitude: latitude,
            longitude: longitude,
            ip_address: statusData.ip_address,
            network_operator: statusData.network_operator || 'unknown',
            network_type: statusData.network_type,
            location_accuracy: statusData.location_accuracy,
            created_at: new Date(),
          },
        });
      }

      return updatedDevice;
    } catch (error) {
      console.error('Error updating device status:', error);
      return null;
    }
  },

  // Register device (NEW - was missing)
  async registerDevice(androidId: string, registrationData: {
    registered: boolean;
    registered_at: Date;
    registration_method: string;
  }) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          ...registrationData,
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },



  // GENERATE DEVICE TOKEN
  async generateDeviceToken(androidId: string) {
    const device = await this.getDeviceByAndroidId(androidId);
    if (!device) {
      throw new Error('Device not found');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const salt = await bcrypt.genSalt(10);
    const tokenHash = await bcrypt.hash(token, salt);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await prisma.devices.update({
      where: { android_id: androidId },
      data: {
        device_token_hash: tokenHash,
        token_salt: salt,
        token_expires: expiresAt,
        last_token_used_at: new Date(),
        token_usage_count: (device.token_usage_count || 0) + 1,
        updated_at: new Date(),
      },
    });

    return {
      token,
      expires: expiresAt,
    };
  },




// GENERATE SESSION TOKEN (for any payment - ZESA style)
async generateSessionToken(androidId: string, sessionDays: number, isPermanent: boolean = false) {
  const device = await this.getDeviceByAndroidId(androidId);
  if (!device) {
    throw new Error('Device not found');
  }

  const token = crypto.randomBytes(32).toString('hex');
  const salt = await bcrypt.genSalt(10);
  const tokenHash = await bcrypt.hash(token, salt);

  // Token expires after session days (or never if permanent)
  const expiresAt = isPermanent ? null : (() => {
    const date = new Date();
    date.setDate(date.getDate() + sessionDays);
    return date;
  })();

  await prisma.devices.update({
    where: { android_id: androidId },
    data: {
      device_token_hash: tokenHash,
      token_salt: salt,
      token_expires: expiresAt,
      last_token_used_at: new Date(),
      token_usage_count: (device.token_usage_count || 0) + 1,
      updated_at: new Date(),
    },
  });

  console.log(`✅ Token saved to database`);
  console.log(`   - Expires: ${expiresAt ? expiresAt.toISOString() : 'Never (Permanent)'}`);
  console.log(`✅ Token saved to database`);
  console.log(`   - Expires: ${expiresAt ? expiresAt.toISOString() : 'NEVER (Permanent)'}`);
  console.log(`   - Session Days: ${sessionDays}`);
  console.log(`   - Token Hash: ${tokenHash.substring(0, 20)}...`);

  return {
    token,
    expires: expiresAt,
    sessionDays,
    isPermanent
  };
},







  // VERIFY DEVICE TOKEN
  async verifyDeviceToken(androidId: string, token: string) {
    const device = await this.getDeviceByAndroidId(androidId);
    
    if (!device) {
      return {
        valid: false,
        reason: 'Device not found',
        device: null,
      };
    }

    if (!device.device_token_hash) {
      return {
        valid: false,
        reason: 'No token set for this device',
        device: null,
      };
    }

    if (device.token_expires && new Date() > device.token_expires) {
      return {
        valid: false,
        reason: 'Token has expired',
        device: null,
      };
    }

    const isValid = await bcrypt.compare(token, device.device_token_hash);

    if (!isValid) {
      return {
        valid: false,
        reason: 'Invalid token',
        device: null,
      };
    }

    await prisma.devices.update({
      where: { android_id: androidId },
      data: {
        last_token_used_at: new Date(),
        last_seen: new Date(),
        token_usage_count: (device.token_usage_count || 0) + 1,
        updated_at: new Date(),
      },
    });

    return {
      valid: true,
      reason: 'Token verified successfully',
      device,
    };
  },

  async getOnlineDevices() {
    return await prisma.devices.findMany({
      where: { 
        is_online: true,
        is_active: true,
      },
    });
  },

  async getLockedDevices() {
    return await prisma.devices.findMany({
      where: { is_locked: true },
    });
  },

  async getActiveDevices() {
    return await prisma.devices.findMany({
      where: { is_active: true },
    });
  },

  async searchDevices(searchTerm: string) {
    const term = searchTerm.toLowerCase();
    
    return await prisma.devices.findMany({
      where: {
        OR: [
          { android_id: { contains: term, mode: 'insensitive' } },
          { user_name: { contains: term, mode: 'insensitive' } },
          { device_model: { contains: term, mode: 'insensitive' } },
          { manufacturer: { contains: term, mode: 'insensitive' } },
          { phone_number_1: { contains: term, mode: 'insensitive' } },
          { phone_number_2: { contains: term, mode: 'insensitive' } },
          { serial_number: { contains: term, mode: 'insensitive' } },
          { imei1: { contains: term, mode: 'insensitive' } },
          { imei2: { contains: term, mode: 'insensitive' } },
        ],
      },
    });
  },

  async getDeviceStatistics() {
    const [
      totalDevices,
      onlineDevices,
      lockedDevices,
      blockedDevices,
      registeredDevices,
      activeDevices,
      fullyPaidDevices,
    ] = await Promise.all([
      prisma.devices.count(),
      prisma.devices.count({ where: { is_online: true } }),
      prisma.devices.count({ where: { is_locked: true } }),
      prisma.devices.count({ where: { is_blocked: true } }),
      prisma.devices.count({ where: { registered: true } }),
      prisma.devices.count({ where: { is_active: true } }),
      prisma.devices.count({ where: { is_permanent_unlock: true } }),
    ]);

    const devicesWithPayments = await prisma.devices.count({
      where: {
        amount_paid: {
          gt: 0
        }
      }
    });

    const allDevices = await prisma.devices.findMany();
    
    let totalTokenUsage = 0;
    let totalRemainingBalance = 0;
    let totalDevicePrice = 0;
    let totalAmountPaid = 0;

    allDevices.forEach(device => {
      totalTokenUsage += device.token_usage_count || 0;
      if (device.device_price) {
        totalDevicePrice += toNumber(device.device_price);
        totalAmountPaid += toNumber(device.amount_paid || 0);
        totalRemainingBalance += toNumber(device.device_price) - toNumber(device.amount_paid || 0);
      }
    });

    const activePercentage = totalDevices > 0 ? (activeDevices / totalDevices) * 100 : 0;
    const buyingPercentage = totalDevices > 0 ? (devicesWithPayments / totalDevices) * 100 : 0;
    const fullyPaidPercentage = totalDevices > 0 ? (fullyPaidDevices / totalDevices) * 100 : 0;
    
    return {
      totalDevices,
      activeDevices,
      inactiveDevices: totalDevices - activeDevices,
      onlineDevices,
      offlineDevices: totalDevices - onlineDevices,
      lockedDevices,
      unlockedDevices: totalDevices - lockedDevices,
      blockedDevices,
      registeredDevices,
      unregisteredDevices: totalDevices - registeredDevices,
      fullyPaidDevices,
      devicesWithPayments,
      devicesWithoutPayments: totalDevices - devicesWithPayments,
      activePercentage: parseFloat(activePercentage.toFixed(2)),
      buyingPercentage: parseFloat(buyingPercentage.toFixed(2)),
      fullyPaidPercentage: parseFloat(fullyPaidPercentage.toFixed(2)),
      totalDevicePrice: parseFloat(totalDevicePrice.toFixed(2)),
      totalAmountPaid: parseFloat(totalAmountPaid.toFixed(2)),
      totalRemainingBalance: parseFloat(totalRemainingBalance.toFixed(2)),
      totalTokenUsage,
      averageTokenUsagePerDevice: totalDevices > 0 
        ? parseFloat((totalTokenUsage / totalDevices).toFixed(2))
        : 0,
    };
  },

  async cleanupOldDevices() {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const result = await prisma.devices.deleteMany({
      where: {
        last_seen: {
          lt: oneWeekAgo,
        },
        is_active: false,
      },
    });
    
    return result.count;
  },

// Add this new method to your devicesService object
async getDevicesWithLocations() {
  const devices = await this.getDevices();
  
  // Filter devices with valid coordinates
  const devicesWithCoords = devices.filter(device => {
    const lat = Number(device.last_latitude);
    const lng = Number(device.last_longitude);
    return lat && lng && !isNaN(lat) && !isNaN(lng);
  });

  // Get city names for all devices
  const coordsToGeocode = devicesWithCoords.map(device => ({
    lat: Number(device.last_latitude),
    lng: Number(device.last_longitude),
  }));

  const cityCache = await geocodingService.getCitiesForDevices(coordsToGeocode);

  // Attach city names to devices
  const devicesWithCities = devicesWithCoords.map(device => {
    const key = `${Number(device.last_latitude).toFixed(4)},${Number(device.last_longitude).toFixed(4)}`;
    return {
      ...device,
      city: cityCache.get(key) || 'Unknown',
    };
  });

  // Group by city
  const citiesMap = new Map<string, any>();
  
  devicesWithCities.forEach(device => {
    const city = device.city;
    if (!citiesMap.has(city)) {
      citiesMap.set(city, {
        city,
        devices: [],
        online: 0,
        offline: 0,
        coordinates: {
          lat: Number(device.last_latitude),
          lng: Number(device.last_longitude),
        },
      });
    }
    
    const cityData = citiesMap.get(city)!;
    cityData.devices.push(device);
    
    if (device.is_online) {
      cityData.online++;
    } else {
      cityData.offline++;
    }
  });

  return {
    devices: devicesWithCities,
    cities: Array.from(citiesMap.values()),
    totalDevices: devicesWithCities.length,
  };
},


};

