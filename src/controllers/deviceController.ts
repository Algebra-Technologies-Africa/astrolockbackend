// import { Request, Response } from 'express';
// import { devicesService } from '../services/devicesService';
// import { tokenAttemptService } from '../services/appSettingsService';
// import { CreateDeviceSchema, UpdateDeviceSchema } from '../schema/devices';

// export const deviceController = {
//   // Create device
//   async createDevice(req: Request, res: Response) {
//     try {
//       const validatedData = CreateDeviceSchema.parse(req.body);
//       const device = await devicesService.createDevice(validatedData);
//       res.status(201).json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Get all devices
//   async getDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device by ID
//   async getDeviceById(req: Request, res: Response) {
//     try {
//       const device = await devicesService.getDeviceById(req.params.id);
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device by Android ID
//   async getDeviceByAndroidId(req: Request, res: Response) {
//     try {
//       const device = await devicesService.getDeviceByAndroidId(req.params.androidId);
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Update device
//   async updateDevice(req: Request, res: Response) {
//     try {
//       const validatedData = UpdateDeviceSchema.parse(req.body);
//       const device = await devicesService.updateDevice(req.params.id, validatedData);
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Delete device
//   async deleteDevice(req: Request, res: Response) {
//     try {
//       await devicesService.deleteDevice(req.params.id);
//       res.json({ success: true, message: 'Device deleted successfully' });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Generate token for device
//   async generateToken(req: Request, res: Response) {
//     try {
//       const { androidId } = req.body;
      
//       if (!androidId) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Android ID is required' 
//         });
//       }

//       const result = await devicesService.generateDeviceToken(androidId);
      
//       res.json({ 
//         success: true, 
//         data: {
//           token: result.token,
//           expires: result.expires,
//           message: 'Token generated successfully. Keep this token safe - it only works on this device.'
//         }
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Verify token with attempt tracking
//   async verifyToken(req: Request, res: Response) {
//     try {
//       const { androidId, token } = req.body;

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
//         return res.status(429).json({ 
//           success: false, 
//           error: attemptError.message,
//           locked: true 
//         });
//       }

//       // Verify token
//       const verification = await devicesService.verifyDeviceToken(androidId, token);

//       if (!verification.valid) {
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

//       res.json({ 
//         success: true, 
//         valid: true,
//         device: verification.device,
//         message: 'Token verified successfully' 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Search devices
//   async searchDevices(req: Request, res: Response) {
//     try {
//       const { query } = req.query;
      
//       if (!query || typeof query !== 'string') {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Search query is required' 
//         });
//       }

//       const devices = await devicesService.searchDevices(query);
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device statistics
//   async getDeviceStatistics(req: Request, res: Response) {
//     try {
//       const stats = await devicesService.getDeviceStatistics();
//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get online devices
//   async getOnlineDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getOnlineDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get locked devices
//   async getLockedDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getLockedDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Update device status
//   async updateDeviceStatus(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const device = await devicesService.updateDeviceStatus(androidId, req.body);
      
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Register device
//   async registerDevice(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const device = await devicesService.registerDevice(androidId, {
//         registered: true,
//         registered_at: new Date(),
//         registration_method: req.body.registration_method || 'manual'
//       });

//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       res.json({ 
//         success: true, 
//         data: device,
//         message: 'Device registered successfully' 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   }
// };











































// import { Request, Response } from 'express';
// import { devicesService } from '../services/devices.service';
// import { tokenAttemptService } from '../services/settings.service';
// import { CreateDeviceSchema, UpdateDeviceSchema } from '../schemas/device.schema';

// export const deviceController = {
//   // Create device
//   async createDevice(req: Request, res: Response) {
//     try {
//       const validatedData = CreateDeviceSchema.parse(req.body);
//       const device = await devicesService.createDevice(validatedData);
//       res.status(201).json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Get all devices
//   async getDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device by ID
//   async getDeviceById(req: Request, res: Response) {
//     try {
//       const device = await devicesService.getDeviceById(req.params.id);
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device by Android ID
//   async getDeviceByAndroidId(req: Request, res: Response) {
//     try {
//       const device = await devicesService.getDeviceByAndroidId(req.params.androidId);
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Update device
//   async updateDevice(req: Request, res: Response) {
//     try {
//       const validatedData = UpdateDeviceSchema.parse(req.body);
//       const device = await devicesService.updateDevice(req.params.id, validatedData);
//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Delete device
//   async deleteDevice(req: Request, res: Response) {
//     try {
//       await devicesService.deleteDevice(req.params.id);
//       res.json({ success: true, message: 'Device deleted successfully' });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Generate token for device
//   async generateToken(req: Request, res: Response) {
//     try {
//       const { androidId } = req.body;
      
//       if (!androidId) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Android ID is required' 
//         });
//       }

//       const result = await devicesService.generateDeviceToken(androidId);
      
//       res.json({ 
//         success: true, 
//         data: {
//           token: result.token,
//           expires: result.expires,
//           message: 'Token generated successfully. Keep this token safe - it only works on this device.'
//         }
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Verify token with attempt tracking
//   async verifyToken(req: Request, res: Response) {
//     try {
//       const { androidId, token } = req.body;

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
//         return res.status(429).json({ 
//           success: false, 
//           error: attemptError.message,
//           locked: true 
//         });
//       }

//       // Verify token
//       const verification = await devicesService.verifyDeviceToken(androidId, token);

//       if (!verification.valid) {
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

//       res.json({ 
//         success: true, 
//         valid: true,
//         device: verification.device,
//         message: 'Token verified successfully' 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Search devices
//   async searchDevices(req: Request, res: Response) {
//     try {
//       const { query } = req.query;
      
//       if (!query || typeof query !== 'string') {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Search query is required' 
//         });
//       }

//       const devices = await devicesService.searchDevices(query);
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get device statistics
//   async getDeviceStatistics(req: Request, res: Response) {
//     try {
//       const stats = await devicesService.getDeviceStatistics();
//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get online devices
//   async getOnlineDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getOnlineDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Get locked devices
//   async getLockedDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getLockedDevices();
//       res.json({ success: true, data: devices });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // Update device status
//   async updateDeviceStatus(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const device = await devicesService.updateDeviceStatus(androidId, req.body);
      
//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       res.json({ success: true, data: device });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Register device
//   async registerDevice(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const device = await devicesService.registerDevice(androidId, {
//         registered: true,
//         registered_at: new Date(),
//         registration_method: req.body.registration_method || 'manual'
//       });

//       if (!device) {
//         return res.status(404).json({ success: false, error: 'Device not found' });
//       }

//       res.json({ 
//         success: true, 
//         data: device,
//         message: 'Device registered successfully' 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   }
// };














import { Request, Response } from 'express';
import { devicesService } from '../services/devicesService.js';
import { tokenAttemptService } from '../services/appSettingsService.js';
import { CreateDeviceSchema, UpdateDeviceSchema } from '../schema/devices.js';

export const deviceController = {
  // ✅ CREATE DEVICE (Registration)
  async createDevice(req: Request, res: Response) {
    try {
      console.log('📥 Received device creation request');
      console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

      const validatedData = CreateDeviceSchema.parse(req.body);

      // Check if device already exists
      const existingDevice = await devicesService.getDeviceByAndroidId(validatedData.android_id);
      
      if (existingDevice) {
        console.log('⚠️ Device already exists, updating...');
        const updatedDevice = await devicesService.updateDevice(existingDevice.id, {
          ...validatedData,
          last_seen: new Date()
        });
        
        return res.status(200).json({
          success: true,
          message: 'Device updated',
          data: updatedDevice
        });
      }

      const device = await devicesService.createDevice(validatedData);
      console.log('✅ Device created successfully:', device.id);

      res.status(201).json({ 
        success: true, 
        message: 'Device registered successfully',
        data: device 
      });
    } catch (error: any) {
      console.error('❌ Error creating device:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ GET ALL DEVICES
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

  // ✅ GET DEVICE BY ID
  async getDeviceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🔍 Looking for device: ${id}`);

      const device = await devicesService.getDeviceById(id);
      
      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Device found');
      res.json({ success: true, data: device });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ GET DEVICE BY ANDROID ID
  async getDeviceByAndroidId(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log(`🔍 Looking for Android ID: ${androidId}`);

      const device = await devicesService.getDeviceByAndroidId(androidId);
      
      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Device found');
      res.json({ success: true, data: device });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ UPDATE DEVICE
  async updateDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🔄 Updating device: ${id}`);

      const validatedData = UpdateDeviceSchema.parse(req.body);
      const device = await devicesService.updateDevice(id, validatedData);

      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Device updated successfully');
      res.json({ success: true, data: device });
    } catch (error: any) {
      console.error('❌ Error updating device:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ DELETE DEVICE
  async deleteDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting device: ${id}`);

      const deleted = await devicesService.deleteDevice(id);

      if (!deleted) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Device deleted successfully');
      res.json({ success: true, message: 'Device deleted successfully' });
    } catch (error: any) {
      console.error('❌ Error deleting device:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ GENERATE TOKEN
  async generateToken(req: Request, res: Response) {
    try {
      const { androidId } = req.body;
      console.log(`🔑 Generating token for: ${androidId}`);
      
      if (!androidId) {
        return res.status(400).json({ 
          success: false, 
          error: 'Android ID is required' 
        });
      }

      const result = await devicesService.generateDeviceToken(androidId);
      console.log('✅ Token generated successfully');
      
      res.json({ 
        success: true, 
        data: {
          token: result.token,
          expires: result.expires,
          message: 'Token generated successfully. Keep this token safe - it only works on this device.'
        }
      });
    } catch (error: any) {
      console.error('❌ Error generating token:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ VERIFY TOKEN
  async verifyToken(req: Request, res: Response) {
    try {
      const { androidId, token } = req.body;
      console.log(`🔐 Verifying token for: ${androidId}`);

      if (!androidId || !token) {
        return res.status(400).json({ 
          success: false, 
          error: 'Android ID and token are required' 
        });
      }

      // Check attempt limits
      try {
        await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
      } catch (attemptError: any) {
        console.log('⚠️ Too many attempts');
        return res.status(429).json({ 
          success: false, 
          error: attemptError.message,
          locked: true 
        });
      }

      // Verify token
      const verification = await devicesService.verifyDeviceToken(androidId, token);

      if (!verification.valid) {
        console.log('❌ Token verification failed');
        // Record failed attempt
        await tokenAttemptService.checkAndUpdateAttempts(androidId, false);
        
        return res.status(401).json({ 
          success: false, 
          error: verification.reason,
          valid: false 
        });
      }

      // Success - reset attempts
      await tokenAttemptService.checkAndUpdateAttempts(androidId, true);
      console.log('✅ Token verified successfully');

      res.json({ 
        success: true, 
        valid: true,
        device: verification.device,
        message: 'Token verified successfully' 
      });
    } catch (error: any) {
      console.error('❌ Error verifying token:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ SEARCH DEVICES
  async searchDevices(req: Request, res: Response) {
    try {
      const { query } = req.query;
      console.log(`🔍 Searching devices: ${query}`);
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ 
          success: false, 
          error: 'Search query is required' 
        });
      }

      const devices = await devicesService.searchDevices(query);
      console.log(`✅ Found ${devices.length} matching devices`);

      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      console.error('❌ Error searching devices:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ GET DEVICE STATISTICS
  async getDeviceStatistics(req: Request, res: Response) {
    try {
      console.log('📊 Fetching device statistics...');
      const stats = await devicesService.getDeviceStatistics();
      console.log('✅ Statistics retrieved');

      res.json({ success: true, data: stats });
    } catch (error: any) {
      console.error('❌ Error fetching statistics:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ GET ONLINE DEVICES
  async getOnlineDevices(req: Request, res: Response) {
    try {
      console.log('📡 Fetching online devices...');
      const devices = await devicesService.getOnlineDevices();
      console.log(`✅ Found ${devices.length} online devices`);

      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      console.error('❌ Error fetching online devices:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ GET LOCKED DEVICES
  async getLockedDevices(req: Request, res: Response) {
    try {
      console.log('🔒 Fetching locked devices...');
      const devices = await devicesService.getLockedDevices();
      console.log(`✅ Found ${devices.length} locked devices`);

      res.json({ 
        success: true, 
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      console.error('❌ Error fetching locked devices:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  // ✅ UPDATE DEVICE STATUS
  async updateDeviceStatus(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log(`🔄 Updating status for: ${androidId}`);
      console.log('📦 Status data:', req.body);

      const device = await devicesService.updateDeviceStatus(androidId, req.body);
      
      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Status updated successfully');
      res.json({ success: true, data: device });
    } catch (error: any) {
      console.error('❌ Error updating status:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // ✅ REGISTER DEVICE
  async registerDevice(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log(`📝 Registering device: ${androidId}`);

      const device = await devicesService.registerDevice(androidId, {
        registered: true,
        registered_at: new Date(),
        registration_method: req.body.registration_method || 'manual'
      });

      if (!device) {
        console.log('❌ Device not found');
        return res.status(404).json({ success: false, error: 'Device not found' });
      }

      console.log('✅ Device registered successfully');
      res.json({ 
        success: true, 
        data: device,
        message: 'Device registered successfully' 
      });
    } catch (error: any) {
      console.error('❌ Error registering device:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  }
};