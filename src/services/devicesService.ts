// import { PrismaClient } from '../generated/prisma/index.js';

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











// // // For testing - in real app, you'd use your database client
// // let devices: any[] = [];
// // let nextId = 1;

// // export const devicesService = {
// //   // Create a new device
// //   async createDevice(data: any) {
// //     const newDevice = {
// //       id: `device-${nextId++}`,
// //       ...data,
// //       created_at: new Date(),
// //       updated_at: new Date(),
// //       last_seen: new Date(),
// //     };
    
// //     devices.push(newDevice);
// //     return newDevice;
// //   },

// //   // Get all devices
// //   async getDevices() {
// //     return devices;
// //   },

// //   // Get device by ID
// //   async getDeviceById(id: string) {
// //     return devices.find(device => device.id === id);
// //   },

// //   // Get device by Android ID
// //   async getDeviceByAndroidId(androidId: string) {
// //     return devices.find(device => device.android_id === androidId);
// //   },

// //   // Update device
// //   async updateDevice(id: string, data: any) {
// //     const index = devices.findIndex(device => device.id === id);
// //     if (index === -1) return null;

// //     devices[index] = {
// //       ...devices[index],
// //       ...data,
// //       updated_at: new Date(),
// //     };

// //     return devices[index];
// //   },

// //   // Delete device
// //   async deleteDevice(id: string) {
// //     const index = devices.findIndex(device => device.id === id);
// //     if (index === -1) return false;

// //     devices.splice(index, 1);
// //     return true;
// //   },

// //   // Update device status
// //   async updateDeviceStatus(androidId: string, statusData: {
// //     is_online?: boolean;
// //     is_locked?: boolean;
// //     is_blocked?: boolean;
// //     is_permanent_unlock?: boolean;
// //     last_seen?: Date;
// //     last_latitude?: number;
// //     last_longitude?: number;
// //   }) {
// //     const device = await this.getDeviceByAndroidId(androidId);
// //     if (!device) return null;

// //     return this.updateDevice(device.id, {
// //       ...statusData,
// //       last_seen: new Date(),
// //     });
// //   },

// //   // Get device by IMEI
// //   async getDeviceByImei(imei: string) {
// //     return devices.find(device => 
// //       device.imei1 === imei || device.imei2 === imei
// //     );
// //   },

// //   // Get device by serial number
// //   async getDeviceBySerialNumber(serialNumber: string) {
// //     return devices.find(device => device.serial_number === serialNumber);
// //   },

// //   // Get online devices
// //   async getOnlineDevices() {
// //     return devices.filter(device => device.is_online === true);
// //   },

// //   // Get locked devices
// //   async getLockedDevices() {
// //     return devices.filter(device => device.is_locked === true);
// //   },

// //   // Get devices with low balance
// //   async getDevicesWithLowBalance(threshold: number = 0) {
// //     return devices.filter(device => 
// //       device.balance !== undefined && 
// //       device.balance !== null && 
// //       device.balance <= threshold
// //     );
// //   },

// //   // Update device location
// //   async updateDeviceLocation(androidId: string, latitude: number, longitude: number) {
// //     const device = await this.getDeviceByAndroidId(androidId);
// //     if (!device) return null;

// //     return this.updateDevice(device.id, {
// //       last_latitude: latitude,
// //       last_longitude: longitude,
// //       last_seen: new Date(),
// //     });
// //   },

// //   // Register device
// //   async registerDevice(androidId: string, registrationData: {
// //     registered: boolean;
// //     registered_at: Date;
// //     registration_method?: string;
// //   }) {
// //     const device = await this.getDeviceByAndroidId(androidId);
// //     if (!device) return null;

// //     return this.updateDevice(device.id, {
// //       ...registrationData,
// //       registered: true,
// //     });
// //   },

// //   // Reset device token
// //   async resetDeviceToken(androidId: string, tokenData: {
// //     device_token_hash?: string;
// //     token_salt?: string;
// //     token_expires?: Date;
// //   }) {
// //     const device = await this.getDeviceByAndroidId(androidId);
// //     if (!device) return null;

// //     return this.updateDevice(device.id, {
// //       ...tokenData,
// //       last_token_used_at: new Date(),
// //     });
// //   },

// //   // Update device balance
// //   async updateDeviceBalance(androidId: string, newBalance: number) {
// //     const device = await this.getDeviceByAndroidId(androidId);
// //     if (!device) return null;

// //     return this.updateDevice(device.id, {
// //       balance: newBalance,
// //       updated_at: new Date(),
// //     });
// //   },

// //   // Bulk update device status
// //   async bulkUpdateDeviceStatus(deviceIds: string[], statusData: any) {
// //     const results = [];
    
// //     for (const id of deviceIds) {
// //       const device = await this.updateDevice(id, {
// //         ...statusData,
// //         updated_at: new Date(),
// //       });
// //       results.push(device);
// //     }
    
// //     return results;
// //   },

// //   // Search devices
// //   async searchDevices(searchTerm: string) {
// //     const term = searchTerm.toLowerCase();
// //     return devices.filter(device => 
// //       device.android_id?.toLowerCase().includes(term) ||
// //       device.device_model?.toLowerCase().includes(term) ||
// //       device.manufacturer?.toLowerCase().includes(term) ||
// //       device.phone_number_1?.toLowerCase().includes(term) ||
// //       device.phone_number_2?.toLowerCase().includes(term) ||
// //       device.serial_number?.toLowerCase().includes(term) ||
// //       device.imei1?.toLowerCase().includes(term) ||
// //       device.imei2?.toLowerCase().includes(term)
// //     );
// //   },

// //   // Get device statistics
// //   async getDeviceStatistics() {
// //     const totalDevices = devices.length;
// //     const onlineDevices = devices.filter(d => d.is_online).length;
// //     const lockedDevices = devices.filter(d => d.is_locked).length;
// //     const blockedDevices = devices.filter(d => d.is_blocked).length;
// //     const registeredDevices = devices.filter(d => d.registered).length;
    
// //     return {
// //       totalDevices,
// //       onlineDevices,
// //       offlineDevices: totalDevices - onlineDevices,
// //       lockedDevices,
// //       unlockedDevices: totalDevices - lockedDevices,
// //       blockedDevices,
// //       registeredDevices,
// //       unregisteredDevices: totalDevices - registeredDevices,
// //     };
// //   },

// //   // Clean up old devices (for testing)
// //   async cleanupOldDevices() {
// //     const oneWeekAgo = new Date();
// //     oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
// //     devices = devices.filter(device => 
// //       device.last_seen && new Date(device.last_seen) > oneWeekAgo
// //     );
    
// //     return devices.length;
// //   }
// // };


















import { PrismaClient } from '../generated/prisma/index.js';
import crypto from 'crypto';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const devicesService = {
  // Create a new device
  async createDevice(data: any) {
    const newDevice = await prisma.devices.create({
      data: {
        ...data,
        created_at: new Date(),
        updated_at: new Date(),
        last_seen: new Date(),
      },
    });
    
    return newDevice;
  },

  // Get all devices
  async getDevices() {
    return await prisma.devices.findMany({
      orderBy: {
        created_at: 'desc',
      },
    });
  },

  // Get device by ID
  async getDeviceById(id: string) {
    return await prisma.devices.findUnique({
      where: { id },
    });
  },

  // Get device by Android ID
  async getDeviceByAndroidId(androidId: string) {
    return await prisma.devices.findUnique({
      where: { android_id: androidId },
    });
  },

  // Update device
  async updateDevice(id: string, data: any) {
    try {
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

  // Update device status
  async updateDeviceStatus(androidId: string, statusData: {
    is_online?: boolean;
    is_locked?: boolean;
    is_blocked?: boolean;
    is_permanent_unlock?: boolean;
    last_seen?: Date;
    last_latitude?: number;
    last_longitude?: number;
  }) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          ...statusData,
          last_seen: new Date(),
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // ✅ GENERATE DEVICE TOKEN
  async generateDeviceToken(androidId: string) {
    const device = await this.getDeviceByAndroidId(androidId);
    if (!device) {
      throw new Error('Device not found');
    }

    // Generate a random token
    const token = crypto.randomBytes(32).toString('hex');
    
    // Generate a salt and hash the token
    const salt = await bcrypt.genSalt(10);
    const tokenHash = await bcrypt.hash(token, salt);

    // Token expires in 30 days
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Save token to database
    await prisma.devices.update({
      where: { android_id: androidId },
      data: {
        device_token_hash: tokenHash,
        token_salt: salt,
        token_expires: expiresAt,
        last_token_used_at: new Date(),
        updated_at: new Date(),
      },
    });

    return {
      token, // Return the plain token to user (only time they'll see it)
      expires: expiresAt,
    };
  },

  // ✅ VERIFY DEVICE TOKEN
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

    // Check if token has expired
    if (device.token_expires && new Date() > device.token_expires) {
      return {
        valid: false,
        reason: 'Token has expired',
        device: null,
      };
    }

    // Verify the token
    const isValid = await bcrypt.compare(token, device.device_token_hash);

    if (!isValid) {
      return {
        valid: false,
        reason: 'Invalid token',
        device: null,
      };
    }

    // Update last token used time
    await prisma.devices.update({
      where: { android_id: androidId },
      data: {
        last_token_used_at: new Date(),
        last_seen: new Date(),
        updated_at: new Date(),
      },
    });

    return {
      valid: true,
      reason: 'Token verified successfully',
      device,
    };
  },

  // Get device by IMEI
  async getDeviceByImei(imei: string) {
    return await prisma.devices.findFirst({
      where: {
        OR: [
          { imei1: imei },
          { imei2: imei },
        ],
      },
    });
  },

  // Get device by serial number
  async getDeviceBySerialNumber(serialNumber: string) {
    return await prisma.devices.findFirst({
      where: { serial_number: serialNumber },
    });
  },

  // Get online devices
  async getOnlineDevices() {
    return await prisma.devices.findMany({
      where: { is_online: true },
    });
  },

  // Get locked devices
  async getLockedDevices() {
    return await prisma.devices.findMany({
      where: { is_locked: true },
    });
  },

  // Get devices with low balance
  async getDevicesWithLowBalance(threshold: number = 0) {
    return await prisma.devices.findMany({
      where: {
        balance: {
          lte: threshold,
          not: null,
        },
      },
    });
  },

  // Update device location
  async updateDeviceLocation(androidId: string, latitude: number, longitude: number) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          last_latitude: latitude,
          last_longitude: longitude,
          last_seen: new Date(),
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Register device
  async registerDevice(androidId: string, registrationData: {
    registered: boolean;
    registered_at: Date;
    registration_method?: string;
  }) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          ...registrationData,
          registered: true,
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Reset device token
  async resetDeviceToken(androidId: string, tokenData: {
    device_token_hash?: string;
    token_salt?: string;
    token_expires?: Date;
  }) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          ...tokenData,
          last_token_used_at: new Date(),
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Update device balance
  async updateDeviceBalance(androidId: string, newBalance: number) {
    try {
      const updatedDevice = await prisma.devices.update({
        where: { android_id: androidId },
        data: {
          balance: newBalance,
          updated_at: new Date(),
        },
      });
      return updatedDevice;
    } catch (error) {
      return null;
    }
  },

  // Bulk update device status
  async bulkUpdateDeviceStatus(deviceIds: string[], statusData: any) {
    const results = [];
    
    for (const id of deviceIds) {
      const device = await this.updateDevice(id, {
        ...statusData,
        updated_at: new Date(),
      });
      if (device) {
        results.push(device);
      }
    }
    
    return results;
  },

  // Search devices
  async searchDevices(searchTerm: string) {
    const term = searchTerm.toLowerCase();
    
    return await prisma.devices.findMany({
      where: {
        OR: [
          { android_id: { contains: term, mode: 'insensitive' } },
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

  // Get device statistics
  async getDeviceStatistics() {
    const [
      totalDevices,
      onlineDevices,
      lockedDevices,
      blockedDevices,
      registeredDevices,
    ] = await Promise.all([
      prisma.devices.count(),
      prisma.devices.count({ where: { is_online: true } }),
      prisma.devices.count({ where: { is_locked: true } }),
      prisma.devices.count({ where: { is_blocked: true } }),
      prisma.devices.count({ where: { registered: true } }),
    ]);
    
    return {
      totalDevices,
      onlineDevices,
      offlineDevices: totalDevices - onlineDevices,
      lockedDevices,
      unlockedDevices: totalDevices - lockedDevices,
      blockedDevices,
      registeredDevices,
      unregisteredDevices: totalDevices - registeredDevices,
    };
  },

  // Clean up old devices
  async cleanupOldDevices() {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const result = await prisma.devices.deleteMany({
      where: {
        last_seen: {
          lt: oneWeekAgo,
        },
      },
    });
    
    return result.count;
  },
};