// import { Request, Response } from 'express';
// import { devicesService } from '../services/devicesService.js'; // ✅ .js extension
// import { CreateDeviceSchema, UpdateDeviceSchema } from '../schema/devices.js'; // ✅ .js extension

// export const devicesController = {
//   // Create a new device
//   async createDevice(req: Request, res: Response) {
//     try {
//       const validatedData = CreateDeviceSchema.parse(req.body);
//       const device = await devicesService.createDevice(validatedData);
      
//       res.status(201).json({
//         success: true,
//         data: device,
//         message: 'Device created successfully'
//       });
//     } catch (error) {
//       res.status(400).json({
//         success: false,
//         error: 'Invalid device data',
//         details: error
//       });
//     }
//   },

//   // Get all devices
//   async getDevices(req: Request, res: Response) {
//     try {
//       const devices = await devicesService.getDevices();
      
//       res.json({
//         success: true,
//         data: devices,
//         count: devices.length
//       });
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: 'Failed to fetch devices'
//       });
//     }
//   },

//   // Get device by ID
//   async getDeviceById(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       const device = await devicesService.getDeviceById(id);
      
//       if (!device) {
//         return res.status(404).json({
//           success: false,
//           error: 'Device not found'
//         });
//       }

//       res.json({
//         success: true,
//         data: device
//       });
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: 'Failed to fetch device'
//       });
//     }
//   },

//   // Get device by Android ID
//   async getDeviceByAndroidId(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const device = await devicesService.getDeviceByAndroidId(androidId);
      
//       if (!device) {
//         return res.status(404).json({
//           success: false,
//           error: 'Device not found'
//         });
//       }

//       res.json({
//         success: true,
//         data: device
//       });
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: 'Failed to fetch device'
//       });
//     }
//   },

//   // Update device
//   async updateDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       const validatedData = UpdateDeviceSchema.parse(req.body);
      
//       const device = await devicesService.updateDevice(id, validatedData);
      
//       if (!device) {
//         return res.status(404).json({
//           success: false,
//           error: 'Device not found'
//         });
//       }

//       res.json({
//         success: true,
//         data: device,
//         message: 'Device updated successfully'
//       });
//     } catch (error) {
//       res.status(400).json({
//         success: false,
//         error: 'Invalid device data',
//         details: error
//       });
//     }
//   },

//   // Delete device
//   async deleteDevice(req: Request, res: Response) {
//     try {
//       const { id } = req.params;
//       const success = await devicesService.deleteDevice(id);
      
//       if (!success) {
//         return res.status(404).json({
//           success: false,
//           error: 'Device not found'
//         });
//       }

//       res.json({
//         success: true,
//         message: 'Device deleted successfully'
//       });
//     } catch (error) {
//       res.status(500).json({
//         success: false,
//         error: 'Failed to delete device'
//       });
//     }
//   },

//   // Update device status
//   async updateDeviceStatus(req: Request, res: Response) {
//     try {
//       const { androidId } = req.params;
//       const statusData = req.body;
      
//       const device = await devicesService.updateDeviceStatus(androidId, statusData);
      
//       if (!device) {
//         return res.status(404).json({
//           success: false,
//           error: 'Device not found'
//         });
//       }

//       res.json({
//         success: true,
//         data: device,
//         message: 'Device status updated successfully'
//       });
//     } catch (error) {
//       res.status(400).json({
//         success: false,
//         error: 'Failed to update device status'
//       });
//     }
//   }
// };

















import { Request, Response } from 'express';
import { devicesService } from '../services/devicesService.js';

export const devicesController = {
  // ✅ CREATE DEVICE (Registration)
  async createDevice(req: Request, res: Response) {
    try {
      console.log('📥 Received registration request');
      console.log('📦 Request body:', JSON.stringify(req.body, null, 2));

      const deviceData = req.body;

      // ✅ Validate required fields
      if (!deviceData.android_id) {
        console.error('❌ Missing android_id');
        return res.status(400).json({
          success: false,
          error: 'android_id is required'
        });
      }

      // ✅ Check if device already exists
      const existingDevice = await devicesService.getDeviceByAndroidId(deviceData.android_id);
      
      if (existingDevice) {
        console.log('⚠️ Device already exists, updating...');
        const updatedDevice = await devicesService.updateDevice(existingDevice.id, {
          ...deviceData,
          last_seen: new Date()
        });
        
        return res.status(200).json({
          success: true,
          message: 'Device updated',
          data: updatedDevice
        });
      }

      // ✅ Create new device
      const newDevice = await devicesService.createDevice(deviceData);
      console.log('✅ Device registered:', newDevice.id);

      res.status(201).json({
        success: true,
        message: 'Device registered successfully',
        data: newDevice
      });

    } catch (error: any) {
      console.error('❌ Error creating device:', error.message);
      console.error(error.stack);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // ✅ GET ALL DEVICES
  async getDevices(req: Request, res: Response) {
    try {
      console.log('📋 Fetching all devices...');
      const devices = await devicesService.getDevices();
      console.log(`✅ Found ${devices.length} devices`);
      
      res.status(200).json({
        success: true,
        data: devices,
        count: devices.length
      });
    } catch (error: any) {
      console.error('❌ Error fetching devices:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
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
        return res.status(404).json({
          success: false,
          error: 'Device not found'
        });
      }

      console.log('✅ Device found');
      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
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
        return res.status(404).json({
          success: false,
          error: 'Device not found'
        });
      }

      console.log('✅ Device found');
      res.status(200).json({
        success: true,
        data: device
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // ✅ UPDATE DEVICE
  async updateDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🔄 Updating device: ${id}`);
      
      const updatedDevice = await devicesService.updateDevice(id, req.body);
      
      if (!updatedDevice) {
        return res.status(404).json({
          success: false,
          error: 'Device not found'
        });
      }

      console.log('✅ Device updated');
      res.status(200).json({
        success: true,
        data: updatedDevice
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // ✅ DELETE DEVICE
  async deleteDevice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting device: ${id}`);
      
      const deleted = await devicesService.deleteDevice(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Device not found'
        });
      }

      console.log('✅ Device deleted');
      res.status(200).json({
        success: true,
        message: 'Device deleted'
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // ✅ UPDATE DEVICE STATUS
  async updateDeviceStatus(req: Request, res: Response) {
    try {
      const { androidId } = req.params;
      console.log(`🔄 Updating status for: ${androidId}`);
      console.log('📦 Status data:', req.body);
      
      const updatedDevice = await devicesService.updateDeviceStatus(androidId, req.body);
      
      if (!updatedDevice) {
        console.log('❌ Device not found');
        return res.status(404).json({
          success: false,
          error: 'Device not found'
        });
      }

      console.log('✅ Status updated');
      res.status(200).json({
        success: true,
        data: updatedDevice
      });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
};