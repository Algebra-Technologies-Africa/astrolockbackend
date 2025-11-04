// import { Request, Response } from 'express';
// import { devicesService } from '../services/devicesService.js';
// import { tokenAttemptService } from '../services/appSettingsService.js';
// import { CreateDeviceSchema, UpdateDeviceSchema } from '../schema/devices.js';

// export const deviceController = {
//   // ✅ CREATE DEVICE (Registration)
//   async createDevice(req: Request, res: Response) {
//     try {
//       console.log('📥 Received device creation request');
//       console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

//       const validatedData = CreateDeviceSchema.parse(req.body);

//       // Check if device already exists
//       const existingDevice = await devicesService.getDeviceByAndroidId(validatedData.android_id);
      
//       if (existingDevice) {
//         console.log('⚠️ Device already exists, updating...');
//         const updatedDevice = await devicesService.updateDevice(existingDevice.id, {
//           ...validatedData,
//           last_seen: new Date()
//         });
        
//         return res.status(200).json({
//           success: true,
//           message: 'Device updated',
//           data: updatedDevice
//         });
//       }

//       const device = await devicesService.createDevice(validatedData);
//       console.log('✅ Device created successfully:', device.id);

//       res.status(201).json({ 
//         success: true, 
//         message: 'Device registered successfully',
//         data: device 
//       });
//     } catch (error: any) {
//       console.error('❌ Error creating device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET ALL DEVICES
//   async getDevices(req: Request, res: Response) {
//     try {
//       console.log('📋 Fetching all devices...');
//       const devices = await devicesService.getDevices();
//       console.log(`✅ Found ${devices.length} devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET DEVICE BY ID
//   async getDeviceById(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🔍 Looking for device: ${id}`);

//       const device = await devicesService.getDeviceById(id);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device found');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET DEVICE BY ANDROID ID
//   async getDeviceByAndroidId(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`🔍 Looking for Android ID: ${androidId}`);

//       const device = await devicesService.getDeviceByAndroidId(androidId);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device found');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ UPDATE DEVICE
//   async updateDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🔄 Updating device: ${id}`);

//       const validatedData = UpdateDeviceSchema.parse(req.body);
//       const device = await devicesService.updateDevice(id, validatedData);

//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device updated successfully');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error updating device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ DELETE DEVICE
//   async deleteDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🗑️ Deleting device: ${id}`);

//       const deleted = await devicesService.deleteDevice(id);

//       if (!deleted) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device deleted successfully');
//       res.json({ success: true, message: 'Device deleted successfully' });
//     } catch (error: any) {
//       console.error('❌ Error deleting device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GENERATE TOKEN
//   async generateToken(req: Request, res: Response) {
//     try {
//       const { androidId } = req.body;
//       console.log(`🔑 Generating token for: ${androidId}`);
      
//       if (!androidId) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Android ID is required' 
//         });
//       }

//       const result = await devicesService.generateDeviceToken(androidId);
//       console.log('✅ Token generated successfully');
      
//       res.json({ 
//         success: true, 
//         data: {
//           token: result.token,
//           expires: result.expires,
//           message: 'Token generated successfully. Keep this token safe - it only works on this device.'
//         }
//       });
//     } catch (error: any) {
//       console.error('❌ Error generating token:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ VERIFY TOKEN
//   async verifyToken(req: Request, res: Response) {
//     try {
//       const { androidId, token } = req.body;
//       console.log(`🔐 Verifying token for: ${androidId}`);

//       if (!androidId || !token) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Android ID and token are required' 
//         });
//       }

//       // Check attempt limits
//       try {
//         await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
//       } catch (attemptError: any) {
//         console.log('⚠️ Too many attempts');
//         return res.status(429).json({ 
//           success: false, 
//           error: attemptError.message,
//           locked: true 
//         });
//       }

//       // Verify token
//       const verification = await devicesService.verifyDeviceToken(androidId, token);

//       if (!verification.valid) {
//         console.log('❌ Token verification failed');
//         // Record failed attempt
//         await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
        
//         return res.status(401).json({ 
//           success: false, 
//           error: verification.reason,
//           valid: false 
//         });
//       }

//       // Success - reset attempts
//       await tokenAttemptService.checkAndUpdateAttempts(androidId, true);
//       console.log('✅ Token verified successfully');

//       res.json({ 
//         success: true, 
//         valid: true,
//         device: verification.device,
//         message: 'Token verified successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error verifying token:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ SEARCH DEVICES
//   async searchDevices(req: Request, res: Response) {
//     try {
//       const { query } = req.query;
//       console.log(`🔍 Searching devices: ${query}`);
      
//       if (!query || typeof query !== 'string') {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Search query is required' 
//         });
//       }

//       const devices = await devicesService.searchDevices(query);
//       console.log(`✅ Found ${devices.length} matching devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error searching devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET DEVICE STATISTICS
//   async getDeviceStatistics(req: Request, res: Response) {
//     try {
//       console.log('📊 Fetching device statistics...');
//       const stats = await devicesService.getDeviceStatistics();
//       console.log('✅ Statistics retrieved');

//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       console.error('❌ Error fetching statistics:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET ONLINE DEVICES
//   async getOnlineDevices(req: Request, res: Response) {
//     try {
//       console.log('📡 Fetching online devices...');
//       const devices = await devicesService.getOnlineDevices();
//       console.log(`✅ Found ${devices.length} online devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching online devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ GET LOCKED DEVICES
//   async getLockedDevices(req: Request, res: Response) {
//     try {
//       console.log('🔒 Fetching locked devices...');
//       const devices = await devicesService.getLockedDevices();
//       console.log(`✅ Found ${devices.length} locked devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching locked devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ UPDATE DEVICE STATUS
//   async updateDeviceStatus(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`🔄 Updating status for: ${androidId}`);
//       console.log('📦 Status data:', req.body);

//       const device = await devicesService.updateDeviceStatus(androidId, req.body);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Status updated successfully');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error updating status:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // ✅ REGISTER DEVICE
//   async registerDevice(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`📝 Registering device: ${androidId}`);

//       const device = await devicesService.registerDevice(androidId, {
//         registered: true,
//         registered_at: new Date(),
//         registration_method: req.body.registration_method || 'manual'
//       });

//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device registered successfully');
//       res.json({ 
//         success: true, 
//         data: device,
//         message: 'Device registered successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error registering device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   }
// };















// // controllers/deviceController.ts
// import { Request, Response } from 'express';
// import { devicesService } from '../services/devicesService.js';
// import { tokenAttemptService } from '../services/appSettingsService.js';
// import { CreateDeviceSchema, UpdateDeviceSchema } from '../schema/devices.js';

// export const deviceController = {
//   // CREATE DEVICE (Registration)
//   async createDevice(req: Request, res: Response) {
//     try {
//       console.log('📥 Received device creation request');
//       console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

//       const validatedData = CreateDeviceSchema.parse(req.body);

//       // Check if device already exists
//       const existingDevice = await devicesService.getDeviceByAndroidId(validatedData.android_id);
      
//       if (existingDevice) {
//         console.log('⚠️ Device already exists, updating...');
//         const updatedDevice = await devicesService.updateDevice(existingDevice.id, {
//           ...validatedData,
//           last_seen: new Date()
//         });
        
//         return res.status(200).json({
//           success: true,
//           message: 'Device updated',
//           data: updatedDevice
//         });
//       }

//       const device = await devicesService.createDevice(validatedData);
//       console.log('✅ Device created successfully:', device.id);

//       res.status(201).json({ 
//         success: true, 
//         message: 'Device registered successfully',
//         data: device 
//       });
//     } catch (error: any) {
//       console.error('❌ Error creating device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // GET ALL DEVICES
//   async getDevices(req: Request, res: Response) {
//     try {
//       console.log('📋 Fetching all devices...');
//       const devices = await devicesService.getDevices();
//       console.log(`✅ Found ${devices.length} devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // GET DEVICE BY ID
//   async getDeviceById(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🔍 Looking for device: ${id}`);

//       const device = await devicesService.getDeviceById(id);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device found');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // GET DEVICE BY ANDROID ID
//   async getDeviceByAndroidId(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`🔍 Looking for Android ID: ${androidId}`);

//       const device = await devicesService.getDeviceByAndroidId(androidId);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device found');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // UPDATE DEVICE
//   async updateDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🔄 Updating device: ${id}`);

//       const validatedData = UpdateDeviceSchema.parse(req.body);
//       const device = await devicesService.updateDevice(id, validatedData);

//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device updated successfully');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error updating device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // DELETE DEVICE
//   async deleteDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       console.log(`🗑️ Deleting device: ${id}`);

//       const deleted = await devicesService.deleteDevice(id);

//       if (!deleted) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device deleted successfully');
//       res.json({ success: true, message: 'Device deleted successfully' });
//     } catch (error: any) {
//       console.error('❌ Error deleting device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 NEW: ACTIVATE/DEACTIVATE DEVICE
//   async toggleDeviceActive(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const { is_active } = req.body;
      
//       console.log(`🔄 Toggling device active status: ${androidId} -> ${is_active}`);

//       if (typeof is_active !== 'boolean') {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'is_active must be a boolean' 
//         });
//       }

//       const device = await devicesService.toggleDeviceActive(androidId, is_active);

//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device status updated');
//       res.json({ 
//         success: true, 
//         data: device,
//         message: `Device ${is_active ? 'activated' : 'deactivated'} successfully`
//       });
//     } catch (error: any) {
//       console.error('❌ Error toggling device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // GENERATE TOKEN
//   async generateToken(req: Request, res: Response) {
//     try {
//       const { androidId } = req.body;
//       console.log(`🔑 Generating token for: ${androidId}`);
      
//       if (!androidId) {
//         return res.status(400).json({success: false, 
//           error: 'Android ID is required' 
//         });
//       }

//       const result = await devicesService.generateDeviceToken(androidId);
//       console.log('✅ Token generated successfully');
      
//       res.json({ 
//         success: true, 
//         data: {
//           token: result.token,
//           expires: result.expires,
//           message: 'Token generated successfully. Keep this token safe - it only works on this device.'
//         }
//       });
//     } catch (error: any) {
//       console.error('❌ Error generating token:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // VERIFY TOKEN
//   async verifyToken(req: Request, res: Response) {
//     try {
//       const { androidId, token } = req.body;
//       console.log(`🔐 Verifying token for: ${androidId}`);

//       if (!androidId || !token) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Android ID and token are required' 
//         });
//       }

//       // Check attempt limits
//       try {
//         await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
//       } catch (attemptError: any) {
//         console.log('⚠️ Too many attempts');
//         return res.status(429).json({ 
//           success: false, 
//           error: attemptError.message,
//           locked: true 
//         });
//       }

//       // Verify token
//       const verification = await devicesService.verifyDeviceToken(androidId, token);

//       if (!verification.valid) {
//         console.log('❌ Token verification failed');
//         await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
        
//         return res.status(401).json({ 
//           success: false, 
//           error: verification.reason,
//           valid: false 
//         });
//       }

//       // Success - reset attempts
//       await tokenAttemptService.checkAndUpdateAttempts(androidId, true);
//       console.log('✅ Token verified successfully');

//       res.json({ 
//         success: true, 
//         valid: true,
//         device: verification.device,
//         message: 'Token verified successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error verifying token:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // SEARCH DEVICES
//   async searchDevices(req: Request, res: Response) {
//     try {
//       const { query } = req.query;
//       console.log(`🔍 Searching devices: ${query}`);
      
//       if (!query || typeof query !== 'string') {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Search query is required' 
//         });
//       }

//       const devices = await devicesService.searchDevices(query);
//       console.log(`✅ Found ${devices.length} matching devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error searching devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 ENHANCED DEVICE STATISTICS
//   async getDeviceStatistics(req: Request, res: Response) {
//     try {
//       console.log('📊 Fetching device statistics...');
//       const stats = await devicesService.getDeviceStatistics();
//       console.log('✅ Statistics retrieved');

//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       console.error('❌ Error fetching statistics:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // GET ONLINE DEVICES
//   async getOnlineDevices(req: Request, res: Response) {
//     try {
//       console.log('📡 Fetching online devices...');
//       const devices = await devicesService.getOnlineDevices();
//       console.log(`✅ Found ${devices.length} online devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching online devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // GET LOCKED DEVICES
//   async getLockedDevices(req: Request, res: Response) {
//     try {
//       console.log('🔒 Fetching locked devices...');
//       const devices = await devicesService.getLockedDevices();
//       console.log(`✅ Found ${devices.length} locked devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching locked devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 NEW: GET ACTIVE DEVICES
//   async getActiveDevices(req: Request, res: Response) {
//     try {
//       console.log('✅ Fetching active devices...');
//       const devices = await devicesService.getActiveDevices();
//       console.log(`✅ Found ${devices.length} active devices`);

//       res.json({ 
//         success: true, 
//         data: devices,
//         count: devices.length
//       });
//     } catch (error: any) {
//       console.error('❌ Error fetching active devices:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // UPDATE DEVICE STATUS
//   async updateDeviceStatus(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`🔄 Updating status for: ${androidId}`);
//       console.log('📦 Status data:', req.body);

//       const device = await devicesService.updateDeviceStatus(androidId, req.body);
      
//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Status updated successfully');
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       console.error('❌ Error updating status:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // REGISTER DEVICE
//   async registerDevice(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       console.log(`📝 Registering device: ${androidId}`);

//       const device = await devicesService.registerDevice(androidId, {
//         registered: true,
//         registered_at: new Date(),
//         registration_method: req.body.registration_method || 'manual'
//       });

//       if (!device) {
//         console.log('❌ Device not found');
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       console.log('✅ Device registered successfully');
//       res.json({ 
//         success: true, 
//         data: device,
//         message: 'Device registered successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error registering device:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   }

  
// };























// controllers/deviceController.ts - FULLY FIXED
import { Request, Response } from 'express';
import { devicesService } from '../services/devicesService.js';
import { tokenAttemptService, androidVersionPricingService } from '../services/appSettingsService.js';

export const deviceController = {
  // CREATE/UPDATE DEVICE - FIXED WITH PROPER TYPES
  // async createDevice(req: Request, res: Response) {
  //   try {
  //     console.log('📥 ==========================================');
  //     console.log('📥 NEW DEVICE REGISTRATION REQUEST');
  //     console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

  //     const {
  //       android_id,
  //       device_model,
  //       manufacturer,
  //       android_version,
  //       imei1,
  //       imei2,
  //       serial_number,
  //       sim_serial_1,
  //       sim_serial_2,
  //       phone_number_1,
  //       phone_number_2,
  //       sim_slots,
  //       battery_level,
  //       is_locked,
  //       is_online,
  //       registered,
  //       balance,
  //       last_latitude,
  //       last_longitude,
  //       ip_address,
  //       network_operator,
  //       network_type
  //     } = req.body;

  //     if (!android_id) {
  //       return res.status(400).json({
  //         success: false,
  //         error: 'android_id is required'
  //       });
  //     }

  //     // Extract Android version number
  //     const androidVersionMatch = android_version?.match(/(\d+)/);
  //     const androidVersion = androidVersionMatch ? parseInt(androidVersionMatch[1]) : 0;
  //     console.log(`📱 Android Version: ${androidVersion}`);

  //     // Check if device already exists
  //     const existingDevice = await devicesService.getDeviceByAndroidId(android_id);
      
  //     if (existingDevice) {
  //       console.log('⚠️  DEVICE ALREADY EXISTS - UPDATING STATUS');
  //       console.log(`📱 Device ID: ${existingDevice.id}`);
        
  //       // Update device status
  //       const updatedDevice = await devicesService.updateDeviceStatus(
  //         android_id,
  //         {
  //           is_online: is_online ?? true,
  //           is_locked: is_locked ?? existingDevice.is_locked,
  //           last_seen: new Date(),
  //           last_latitude: last_latitude,
  //           last_longitude: last_longitude,
  //           battery_level: battery_level,
  //           battery_status: battery_level 
  //             ? (battery_level > 20 ? 'good' : 'low')
  //             : undefined,
  //           ip_address: ip_address,
  //           network_operator: network_operator || 'unknown',
  //           network_type: network_type
  //         }
  //       );
        
  //       console.log('✅ DEVICE STATUS UPDATED SUCCESSFULLY');
  //       console.log('==========================================\n');
        
  //       return res.status(200).json({
  //         success: true,
  //         message: 'Device status updated',
  //         data: updatedDevice
  //       });
  //     }

  //     // NEW DEVICE - Get pricing
  //     console.log('🆕 NEW DEVICE - FETCHING PRICING');
  //     let devicePrice = 0;
      
  //     try {
  //       const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
  //       if (pricing) {
  //         devicePrice = typeof pricing.price === 'number' 
  //           ? pricing.price 
  //           : parseFloat(pricing.price.toString());
  //         console.log(`💰 Price found: $${devicePrice} for Android ${androidVersion}`);
  //       } else {
  //         console.log(`⚠️  No pricing for Android ${androidVersion}, using $0`);
  //       }
  //     } catch (error) {
  //       console.log('⚠️  Error fetching pricing, using $0');
  //     }

  //     // Create device data
  //     const newDeviceData: any = {
  //       android_id,
  //       device_model: device_model || 'Unknown',
  //       manufacturer: manufacturer || 'Unknown',
  //       android_version: androidVersion.toString(),
  //       imei1: imei1 || 'NOT_AVAILABLE',
  //       imei2: imei2 || null,
  //       serial_number: serial_number || 'unknown',
  //       sim_serial_1: sim_serial_1 || 'NO_SIM',
  //       sim_serial_2: sim_serial_2 || null,
  //       phone_number_1: phone_number_1 || '',
  //       phone_number_2: phone_number_2 || null,
  //       sim_slots: sim_slots || 0,
  //       device_price: devicePrice,
  //       amount_paid: 0,
  //       remaining_balance: devicePrice,
  //       balance: devicePrice,
  //       days_remaining: 0,
  //       is_active: true,
  //       is_online: is_online ?? true,
  //       is_locked: devicePrice > 0,
  //       registered: registered ?? false,
  //       last_seen: new Date(),
  //       created_at: new Date(),
  //       updated_at: new Date()
  //     };

  //     console.log('💾 Creating device in database...');
  //     const device = await devicesService.createDevice(newDeviceData);
  //     console.log(`✅ DEVICE CREATED: ${device.id}`);
  //     console.log(`💰 Price: $${devicePrice}`);
  //     console.log(`🔒 Locked: ${devicePrice > 0}`);

  //     // Create initial status update if we have battery/location data
  //     if (battery_level !== undefined || ip_address) {
  //       console.log('📊 Creating initial status update...');
  //       await devicesService.updateDeviceStatus(android_id, {
  //         battery_level: battery_level,
  //         battery_status: battery_level 
  //           ? (battery_level > 20 ? 'good' : 'low') 
  //           : 'unknown',
  //         is_online: true,
  //         ip_address: ip_address,
  //         network_operator: network_operator || 'unknown',
  //         network_type: network_type,
  //         last_latitude: last_latitude,
  //         last_longitude: last_longitude
  //       });
  //       console.log('✅ Initial status recorded');
  //     }

  //     console.log('✅ REGISTRATION COMPLETE');
  //     console.log('==========================================\n');

  //     res.status(201).json({ 
  //       success: true, 
  //       message: `Device registered with price $${devicePrice}`,
  //       data: device,
  //       pricing: {
  //         android_version: androidVersion,
  //         device_price: devicePrice,
  //         is_locked: devicePrice > 0
  //       }
  //     });
  //   } catch (error: any) {
  //     console.error('❌ ==========================================');
  //     console.error('❌ ERROR CREATING DEVICE');
  //     console.error('❌ Message:', error.message);
  //     console.error('❌ Stack:', error.stack);
  //     console.error('==========================================\n');
      
  //     res.status(400).json({ 
  //       success: false, 
  //       error: error.message,
  //       details: process.env.NODE_ENV === 'development' ? error.stack : undefined
  //     });
  //   }
  // },

// In deviceController.ts - Replace the createDevice method with this:

async createDevice(req: Request, res: Response) {
  try {
    console.log('📥 ==========================================');
    console.log('📥 NEW DEVICE REGISTRATION REQUEST');
    console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

    const {
      android_id,
      device_model,
      manufacturer,
      android_version,
      imei1,
      imei2,
      serial_number,
      sim_serial_1,
      sim_serial_2,
      phone_number_1,
      phone_number_2,
      sim_slots,
      battery_level,
      is_locked,
      is_online,
      registered,
      // DON'T USE balance FROM REQUEST - it's always 0 from Android app
      last_latitude,
      last_longitude,
      ip_address,
      network_operator,
      network_type
    } = req.body;

    if (!android_id) {
      return res.status(400).json({
        success: false,
        error: 'android_id is required'
      });
    }

    // Extract Android version number
    const androidVersionMatch = android_version?.match(/(\d+)/);
    const androidVersion = androidVersionMatch ? parseInt(androidVersionMatch[1]) : 0;
    console.log(`📱 Android Version: ${androidVersion}`);

    // Check if device already exists
    const existingDevice = await devicesService.getDeviceByAndroidId(android_id);
    
    if (existingDevice) {
      console.log('⚠️  DEVICE ALREADY EXISTS - UPDATING STATUS ONLY');
      console.log(`📱 Device ID: ${existingDevice.id}`);
      console.log(`💰 Current Balance: $${existingDevice.balance}`);
      
      // ✅ FIX: Only update status, DON'T touch balance fields
      const updatedDevice = await devicesService.updateDeviceStatus(
        android_id,
        {
          is_online: is_online ?? true,
          is_locked: is_locked ?? existingDevice.is_locked,
          last_seen: new Date(),
          last_latitude: last_latitude,
          last_longitude: last_longitude,
          battery_level: battery_level,
          battery_status: battery_level 
            ? (battery_level > 20 ? 'good' : 'low')
            : undefined,
          ip_address: ip_address,
          network_operator: network_operator || 'unknown',
          network_type: network_type
        }
      );
      
      console.log('✅ DEVICE STATUS UPDATED SUCCESSFULLY');
      console.log(`💰 Balance preserved: $${existingDevice.balance}`);
      console.log('==========================================\n');
      
      return res.status(200).json({
        success: true,
        message: 'Device status updated',
        data: updatedDevice
      });
    }

    // NEW DEVICE - Get pricing
    console.log('🆕 NEW DEVICE - FETCHING PRICING');
    let devicePrice = 0;
    
    try {
      const pricing = await androidVersionPricingService.getPricingByVersion(androidVersion);
      if (pricing) {
        devicePrice = typeof pricing.price === 'number' 
          ? pricing.price 
          : parseFloat(pricing.price.toString());
        console.log(`💰 Price found: $${devicePrice} for Android ${androidVersion}`);
      } else {
        console.log(`⚠️  No pricing for Android ${androidVersion}, using $0`);
      }
    } catch (error) {
      console.log('⚠️  Error fetching pricing, using $0');
    }

    // Create device data - balance should equal device_price for new devices
    const newDeviceData: any = {
      android_id,
      device_model: device_model || 'Unknown',
      manufacturer: manufacturer || 'Unknown',
      android_version: androidVersion.toString(),
      imei1: imei1 || 'NOT_AVAILABLE',
      imei2: imei2 || null,
      serial_number: serial_number || 'unknown',
      sim_serial_1: sim_serial_1 || 'NO_SIM',
      sim_serial_2: sim_serial_2 || null,
      phone_number_1: phone_number_1 || '',
      phone_number_2: phone_number_2 || null,
      sim_slots: sim_slots || 0,
      device_price: devicePrice,
      amount_paid: 0,
      remaining_balance: devicePrice,
      balance: devicePrice, // ✅ FIX: New devices start with balance = price
      days_remaining: 0,
      is_active: true,
      is_online: is_online ?? true,
      is_locked: devicePrice > 0,
      registered: registered ?? false,
      last_seen: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    };

    console.log('💾 Creating device in database...');
    const device = await devicesService.createDevice(newDeviceData);
    console.log(`✅ DEVICE CREATED: ${device.id}`);
    console.log(`💰 Initial Balance: $${devicePrice}`);
    console.log(`🔒 Locked: ${devicePrice > 0}`);

    // Create initial status update if we have battery/location data
    if (battery_level !== undefined || ip_address) {
      console.log('📊 Creating initial status update...');
      await devicesService.updateDeviceStatus(android_id, {
        battery_level: battery_level,
        battery_status: battery_level 
          ? (battery_level > 20 ? 'good' : 'low') 
          : 'unknown',
        is_online: true,
        ip_address: ip_address,
        network_operator: network_operator || 'unknown',
        network_type: network_type,
        last_latitude: last_latitude,
        last_longitude: last_longitude
      });
      console.log('✅ Initial status recorded');
    }

    console.log('✅ REGISTRATION COMPLETE');
    console.log('==========================================\n');

    res.status(201).json({ 
      success: true, 
      message: `Device registered with price $${devicePrice}`,
      data: device,
      pricing: {
        android_version: androidVersion,
        device_price: devicePrice,
        initial_balance: devicePrice,
        is_locked: devicePrice > 0
      }
    });
  } catch (error: any) {
    console.error('❌ ==========================================');
    console.error('❌ ERROR CREATING DEVICE');
    console.error('❌ Message:', error.message);
    console.error('❌ Stack:', error.stack);
    console.error('==========================================\n');
    
    res.status(400).json({ 
      success: false, 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
},


  // GET ALL DEVICES
  async getDevices(req: Request, res: Response) {
    try {
      console.log('📋 Fetching all devices...');
      const devices = await devicesService.getDevices();
      console.log(`✅ Found ${devices.length} devices`);

      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      console.error('❌ Error fetching devices:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET DEVICE BY ID
  async getDeviceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const device = await devicesService.getDeviceById(id);
      
      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ success: true, data: device });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET DEVICE BY ANDROID ID
  async getDeviceByAndroidId(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log(`🔍 Looking for Android ID: ${androidId}`);

      const device = await devicesService.getDeviceByAndroidId(androidId);
      
      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ success: true, data: device });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // UPDATE DEVICE
  async updateDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🔄 Updating device: ${id}`);

      const device = await devicesService.updateDevice(id, req.body);

      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ success: true, data: device });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // DELETE DEVICE
  async deleteDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await devicesService.deleteDevice(id);

      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ success: true, message: 'Device deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // TOGGLE ACTIVE
  async toggleDeviceActive(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      const { is_active } = req.body;

      if (typeof is_active !== 'boolean') {
        return res.status(400).json({ 
          success: false, 
          error: 'is_active must be a boolean' 
        });
      }

      const device = await devicesService.toggleDeviceActive(androidId, is_active);

      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ 
        success: true, 
        data: device,
        message: `Device ${is_active ? 'activated' : 'deactivated'}`
      });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // GENERATE TOKEN
  // async generateToken(req: Request, res: Response) {
  //   try {
  //     const { androidId } = req.body;
      
  //     if (!androidId) {
  //       return res.status(400).json({
  //         success: false, 
  //         error: 'Android ID is required' 
  //       });
  //     }

  //     const result = await devicesService.generateDeviceToken(androidId);
      
  //     res.json({ 
  //       success: true, 
  //       data: {
  //         token: result.token,
  //         expires: result.expires,
  //         message: 'Token generated successfully'
  //       }
  //     });
  //   } catch (error: any) {
  //     res.status(400).json({ success: false, error: error.message });
  //   }
  // },

  
async generateToken(req: Request, res: Response) {
  try {
    // ✅ FIXED: Support both snake_case and camelCase
    const androidId = req.body.android_id || req.body.androidId;
    
    console.log('🔑 Generate Token Request');
    console.log('  Android ID:', androidId);
    
    if (!androidId) {
      return res.status(400).json({
        success: false, 
        error: 'Android ID is required' 
      });
    }

    const result = await devicesService.generateDeviceToken(androidId);
    
    console.log('✅ Token generated successfully for:', androidId);
    
    res.json({ 
      success: true, 
      data: {
        token: result.token,
        expires: result.expires,
        message: 'Token generated successfully'
      }
    });
  } catch (error: any) {
    console.error('❌ Generate token error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
},

  async verifyToken(req: Request, res: Response) {
  try {
    // ✅ FIXED: Support both snake_case and camelCase
    const androidId = req.body.android_id || req.body.androidId;
    const token = req.body.token;

    console.log('🔍 Token Verification Request');
    console.log('  Android ID:', androidId);
    console.log('  Token:', token ? `${token.substring(0, 20)}...` : 'missing');

    if (!androidId || !token) {
      return res.status(400).json({ 
        success: false, 
        error: 'Android ID and token are required' 
      });
    }

    try {
      await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
    } catch (attemptError: any) {
      return res.status(429).json({ 
        success: false, 
        error: attemptError.message,
        locked: true 
      });
    }

    const verification = await devicesService.verifyDeviceToken(androidId, token);

    if (!verification.valid) {
      await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
      
      return res.status(401).json({ 
        success: false, 
        error: verification.reason,
        valid: false 
      });
    }

    await tokenAttemptService.checkAndUpdateAttempts(androidId, true);

    console.log('✅ Token verified successfully for:', androidId);

    res.json({ 
      success: true, 
      valid: true,
      device: verification.device,
      message: 'Token verified successfully' 
    });
  } catch (error: any) {
    console.error('❌ Token verification error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
},

  // SEARCH DEVICES
  async searchDevices(req: Request, res: Response) {
    try {
      const { query } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ 
          success: false, 
          error: 'Search query is required' 
        });
      }

      const devices = await devicesService.searchDevices(query);

      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // STATISTICS
  async getDeviceStatistics(req: Request, res: Response) {
    try {
      const stats = await devicesService.getDeviceStatistics();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET ONLINE DEVICES
  async getOnlineDevices(req: Request, res: Response) {
    try {
      const devices = await devicesService.getOnlineDevices();
      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET LOCKED DEVICES
  async getLockedDevices(req: Request, res: Response) {
    try {
      const devices = await devicesService.getLockedDevices();
      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // GET ACTIVE DEVICES
  async getActiveDevices(req: Request, res: Response) {
    try {
      const devices = await devicesService.getActiveDevices();
      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // UPDATE DEVICE STATUS
  async updateDeviceStatus(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log('🔄 ==========================================');
      console.log(`🔄 STATUS UPDATE for: ${androidId}`);
      console.log('📦 Data:', JSON.stringify(req.body, null, 2));

      const device = await devicesService.updateDeviceStatus(androidId, {
        ...req.body,
        is_online: true,
        last_seen: new Date()
      });
      
      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Status updated successfully');
      console.log('==========================================\n');

      res.json({ 
        success: true, 
        data: device,
        message: 'Device status updated'
      });
    } catch (error: any) {
      console.error('❌ Error updating status:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // REGISTER DEVICE
  async registerDevice(req: Request, res: Response) {
    try {
      const { androidId } = req.params;

      const device = await devicesService.registerDevice(androidId, {
        registered: true,
        registered_at: new Date(),
        registration_method: req.body.registration_method || 'manual'
      });

      if (!device) {
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      res.json({ 
        success: true, 
        data: device,
        message: 'Device registered successfully' 
      });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // Add to deviceController
async getDevicesWithLocations(req: Request, res: Response) {
  try {
    console.log('📍 Fetching devices with location data...');
    const data = await devicesService.getDevicesWithLocations();
    
    console.log(`✅ Found ${data.totalDevices} devices across ${data.cities.length} cities`);
    
    res.json({ 
      success: true, 
      data,
    });
  } catch (error: any) {
    console.error('❌ Error fetching device locations:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
},
};