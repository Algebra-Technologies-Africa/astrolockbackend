// import { Request, Response } from 'express';
// import { paymentService } from '../services/paymentService.js';
// import { 
//   CreatePaymentSchema,
//   UpdatePaymentSchema,
//   CreatePaymentMethodSchema,
//   CreatePaymentPlanSchema 
// } from '../schema/paymentSchema.js';

// export const paymentController = {
//   // Payment Methods
//   async createPaymentMethod(req: Request, res: Response) {
//     try {
//       const validatedData = CreatePaymentMethodSchema.parse(req.body);
//       const method = await paymentService.createPaymentMethod(validatedData);
//       res.status(201).json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentMethods(req: Request, res: Response) {
//     try {
//       const methods = await paymentService.getPaymentMethods();
//       res.json({ success: true, data: methods });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentMethodById(req: Request, res: Response) {
//     try {
//       const method = await paymentService.getPaymentMethodById(req.params.id);
//       if (!method) {
//         return res.status(404).json({ success: false, error: 'Payment method not found' });
//       }
//       res.json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePaymentMethod(req: Request, res: Response) {
//     try {
//       const method = await paymentService.updatePaymentMethod(req.params.id, req.body);
//       res.json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async deletePaymentMethod(req: Request, res: Response) {
//     try {
//       await paymentService.deletePaymentMethod(req.params.id);
//       res.json({ success: true, message: 'Payment method deleted' });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Payment Plans
//   async createPaymentPlan(req: Request, res: Response) {
//     try {
//       const validatedData = CreatePaymentPlanSchema.parse(req.body);
//       const plan = await paymentService.createPaymentPlan(validatedData);
//       res.status(201).json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentPlans(req: Request, res: Response) {
//     try {
//       const plans = await paymentService.getPaymentPlans();
//       res.json({ success: true, data: plans });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentPlanById(req: Request, res: Response) {
//     try {
//       const plan = await paymentService.getPaymentPlanById(req.params.id);
//       if (!plan) {
//         return res.status(404).json({ success: false, error: 'Payment plan not found' });
//       }
//       res.json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePaymentPlan(req: Request, res: Response) {
//     try {
//       const plan = await paymentService.updatePaymentPlan(req.params.id, req.body);
//       res.json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Payments
//   async createPayment(req: Request, res: Response) {
//     try {
//       const validatedData = CreatePaymentSchema.parse(req.body);
//       const payment = await paymentService.createPayment(validatedData);
//       res.status(201).json({ 
//         success: true, 
//         data: payment,
//         message: 'Payment created successfully' 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPayments(req: Request, res: Response) {
//     try {
//       const payments = await paymentService.getPayments();
//       res.json({ success: true, data: payments });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentById(req: Request, res: Response) {
//     try {
//       const payment = await paymentService.getPaymentById(req.params.id);
//       if (!payment) {
//         return res.status(404).json({ success: false, error: 'Payment not found' });
//       }
//       res.json({ success: true, data: payment });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentsByAndroidId(req: Request, res: Response) {
//     try {
//       const payments = await paymentService.getPaymentsByAndroidId(req.params.androidId);
//       res.json({ success: true, data: payments });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePayment(req: Request, res: Response) {
//     try {
//       const validatedData = UpdatePaymentSchema.parse(req.body);
//       const payment = await paymentService.updatePayment(req.params.id, validatedData);
//       res.json({ success: true, data: payment });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async processPayment(req: Request, res: Response) {
//     try {
//       const { status } = req.body;
//       if (!['completed', 'failed'].includes(status)) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Invalid status. Must be "completed" or "failed"' 
//         });
//       }

//       const payment = await paymentService.processPayment(req.params.id, status);
//       res.json({ 
//         success: true, 
//         data: payment,
//         message: `Payment ${status} successfully` 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentStatistics(req: Request, res: Response) {
//     try {
//       const stats = await paymentService.getPaymentStatistics();
//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   }
// };












// // controllers/paymentController.ts
// import { Request, Response } from 'express';
// import { paymentService } from '../services/paymentService.js';
// import { 
//   CreatePaymentSchema,
//   UpdatePaymentSchema,
//   CreatePaymentMethodSchema,
//   CreatePaymentPlanSchema 
// } from '../schema/paymentSchema.js';

// export const paymentController = {
//   // Payment Methods
//   async createPaymentMethod(req: Request, res: Response) {
//     try {
//       const validatedData = CreatePaymentMethodSchema.parse(req.body);
//       const method = await paymentService.createPaymentMethod(validatedData);
//       res.status(201).json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentMethods(req: Request, res: Response) {
//     try {
//       const methods = await paymentService.getPaymentMethods();
//       res.json({ success: true, data: methods });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentMethodById(req: Request, res: Response) {
//     try {
//       const method = await paymentService.getPaymentMethodById(req.params.id);
//       if (!method) {
//         return res.status(404).json({ success: false, error: 'Payment method not found' });
//       }
//       res.json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePaymentMethod(req: Request, res: Response) {
//     try {
//       const method = await paymentService.updatePaymentMethod(req.params.id, req.body);
//       res.json({ success: true, data: method });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async deletePaymentMethod(req: Request, res: Response) {
//     try {
//       await paymentService.deletePaymentMethod(req.params.id);
//       res.json({ success: true, message: 'Payment method deleted' });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Payment Plans
//   async createPaymentPlan(req: Request, res: Response) {
//     try {
//       const validatedData = CreatePaymentPlanSchema.parse(req.body);
//       const plan = await paymentService.createPaymentPlan(validatedData);
//       res.status(201).json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentPlans(req: Request, res: Response) {
//     try {
//       const plans = await paymentService.getPaymentPlans();
//       res.json({ success: true, data: plans });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentPlanById(req: Request, res: Response) {
//     try {
//       const plan = await paymentService.getPaymentPlanById(req.params.id);
//       if (!plan) {
//         return res.status(404).json({ success: false, error: 'Payment plan not found' });
//       }
//       res.json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePaymentPlan(req: Request, res: Response) {
//     try {
//       const plan = await paymentService.updatePaymentPlan(req.params.id, req.body);
//       res.json({ success: true, data: plan });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 NEW: FIRST PAYMENT WITH USER REGISTRATION
//   async createFirstPayment(req: Request, res: Response) {
//     try {
//       console.log('🎉 Creating first payment with user registration');
      
//       const { android_id, user_name, user_gender, user_date_of_birth, payment_amount, payment_method_id } = req.body;

//       if (!android_id || !user_name || !user_gender || !user_date_of_birth || !payment_amount || !payment_method_id) {
//         return res.status(400).json({
//           success: false,
//           error: 'Missing required fields: android_id, user_name, user_gender, user_date_of_birth, payment_amount, payment_method_id'
//         });
//       }

//       const payment = await paymentService.createFirstPayment({
//         android_id,
//         user_name,
//         user_gender,
//         user_date_of_birth,
//         payment_amount,
//         payment_method_id,
//       });

//       res.status(201).json({ 
//         success: true, 
//         data: payment,
//         message: 'First payment created and user registered successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error creating first payment:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // Payments
//   async createPayment(req: Request, res: Response) {
//     try {
//       console.log('💳 Creating payment');
//       const validatedData = CreatePaymentSchema.parse(req.body);
//       const payment = await paymentService.createPayment(validatedData);
//       res.status(201).json({ 
//         success: true, 
//         data: payment,
//         message: 'Payment created successfully' 
//       });
//     } catch (error: any) {
//       console.error('❌ Error creating payment:', error.message);
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async getPayments(req: Request, res: Response) {
//     try {
//       const payments = await paymentService.getPayments();
//       res.json({ success: true, data: payments });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentById(req: Request, res: Response) {
//     try {
//       const payment = await paymentService.getPaymentById(req.params.id);
//       if (!payment) {
//         return res.status(404).json({ success: false, error: 'Payment not found' });
//       }
//       res.json({ success: true, data: payment });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async getPaymentsByAndroidId(req: Request, res: Response) {
//     try {
//       const payments = await paymentService.getPaymentsByAndroidId(req.params.androidId);
//       res.json({ success: true, data: payments });
//     } catch (error: any) {
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   async updatePayment(req: Request, res: Response) {
//     try {
//       const validatedData = UpdatePaymentSchema.parse(req.body);
//       const payment = await paymentService.updatePayment(req.params.id, validatedData);
//       res.json({ success: true, data: payment });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   async processPayment(req: Request, res: Response) {
//     try {
//       const { status } = req.body;
//       if (!['completed', 'failed'].includes(status)) {
//         return res.status(400).json({ 
//           success: false, 
//           error: 'Invalid status. Must be "completed" or "failed"' 
//         });
//       }

//       const payment = await paymentService.processPayment(req.params.id, status);
//       res.json({ 
//         success: true, 
//         data: payment,
//         message: `Payment ${status} successfully` 
//       });
//     } catch (error: any) {
//       res.status(400).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 ENHANCED PAYMENT STATISTICS
//   async getPaymentStatistics(req: Request, res: Response) {
//     try {
//       console.log('📊 Fetching payment statistics...');
//       const stats = await paymentService.getPaymentStatistics();
//       res.json({ success: true, data: stats });
//     } catch (error: any) {
//       console.error('❌ Error fetching statistics:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   },

//   // 🔥 NEW: GET DEVICES BY PAYMENT STATUS
//   async getDevicesByPaymentStatus(req: Request, res: Response) {
//     try {
//       console.log('📊 Fetching devices by payment status...');
//       const result = await paymentService.getDevicesByPaymentStatus();
//       res.json({ success: true, data: result });
//     } catch (error: any) {
//       console.error('❌ Error:', error.message);
//       res.status(500).json({ success: false, error: error.message });
//     }
//   }
// };




















// controllers/paymentController.ts - SIMPLIFIED
import { Request, Response } from 'express';
import { paymentService } from '../services/paymentService.js';

export const paymentController = {
  // Payment Methods
  async createPaymentMethod(req: Request, res: Response) {
    try {
      const method = await paymentService.createPaymentMethod(req.body);
      res.status(201).json({ success: true, data: method });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async getPaymentMethods(req: Request, res: Response) {
    try {
      const methods = await paymentService.getPaymentMethods();
      res.json({ success: true, data: methods });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPaymentMethodById(req: Request, res: Response) {
    try {
      const method = await paymentService.getPaymentMethodById(req.params.id);
      if (!method) {
        return res.status(404).json({ success: false, error: 'Payment method not found' });
      }
      res.json({ success: true, data: method });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updatePaymentMethod(req: Request, res: Response) {
    try {
      const method = await paymentService.updatePaymentMethod(req.params.id, req.body);
      res.json({ success: true, data: method });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async deletePaymentMethod(req: Request, res: Response) {
    try {
      await paymentService.deletePaymentMethod(req.params.id);
      res.json({ success: true, message: 'Payment method deleted' });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // Payment Plans
  async createPaymentPlan(req: Request, res: Response) {
    try {
      const plan = await paymentService.createPaymentPlan(req.body);
      res.status(201).json({ success: true, data: plan });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async getPaymentPlans(req: Request, res: Response) {
    try {
      const plans = await paymentService.getPaymentPlans();
      res.json({ success: true, data: plans });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPaymentPlanById(req: Request, res: Response) {
    try {
      const plan = await paymentService.getPaymentPlanById(req.params.id);
      if (!plan) {
        return res.status(404).json({ success: false, error: 'Payment plan not found' });
      }
      res.json({ success: true, data: plan });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updatePaymentPlan(req: Request, res: Response) {
    try {
      const plan = await paymentService.updatePaymentPlan(req.params.id, req.body);
      res.json({ success: true, data: plan });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  // 🔥 UNIFIED PAYMENT - Auto-detects first payment
  async createPayment(req: Request, res: Response) {
    try {
      console.log('💳 Creating payment (auto-detect first payment)');
      
      const {
        android_id,
        payment_amount,
        payment_method_id,
        // Optional user info
        user_name,
        user_gender,
        user_date_of_birth,
        user_phone,
        user_id
      } = req.body;

      if (!android_id || !payment_amount || !payment_method_id) {
        return res.status(400).json({
          success: false,
          error: 'Required fields: android_id, payment_amount, payment_method_id'
        });
      }

      const payment = await paymentService.createPayment({
        android_id,
        payment_amount,
        payment_method_id,
        user_name,
        user_gender,
        user_date_of_birth,
        user_phone,
        user_id,
      });

      res.status(201).json({ 
        success: true, 
        data: payment,
        message: payment.message 
      });
    } catch (error: any) {
      console.error('❌ Error creating payment:', error.message);
      
      // Better error messages
      if (error.message.includes('requires')) {
        return res.status(400).json({ 
          success: false, 
          error: error.message,
          hint: 'This is the first payment for this device. Please provide user information.'
        });
      }
      
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async getPayments(req: Request, res: Response) {
    try {
      const payments = await paymentService.getPayments();
      res.json({ success: true, data: payments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPaymentById(req: Request, res: Response) {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      if (!payment) {
        return res.status(404).json({ success: false, error: 'Payment not found' });
      }
      res.json({ success: true, data: payment });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPaymentsByAndroidId(req: Request, res: Response) {
    try {
      const payments = await paymentService.getPaymentsByAndroidId(req.params.androidId);
      res.json({ success: true, data: payments });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async updatePayment(req: Request, res: Response) {
    try {
      const payment = await paymentService.updatePayment(req.params.id, req.body);
      res.json({ success: true, data: payment });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async processPayment(req: Request, res: Response) {
    try {
      const { status } = req.body;
      if (!['completed', 'failed'].includes(status)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid status. Must be "completed" or "failed"' 
        });
      }

      const payment = await paymentService.processPayment(req.params.id, status);
      res.json({ 
        success: true, 
        data: payment,
        message: `Payment ${status} successfully` 
      });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  },

  async getPaymentStatistics(req: Request, res: Response) {
    try {
      console.log('📊 Fetching payment statistics...');
      const stats = await paymentService.getPaymentStatistics();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      console.error('❌ Error fetching statistics:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getDevicesByPaymentStatus(req: Request, res: Response) {
    try {
      console.log('📊 Fetching devices by payment status...');
      const result = await paymentService.getDevicesByPaymentStatus();
      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error('❌ Error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
};