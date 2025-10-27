import { Request, Response } from 'express';
import { paymentService } from '../services/paymentService';
import { 
  CreatePaymentSchema,
  UpdatePaymentSchema,
  CreatePaymentMethodSchema,
  CreatePaymentPlanSchema 
} from '../schema/paymentSchema';

export const paymentController = {
  // Payment Methods
  async createPaymentMethod(req: Request, res: Response) {
    try {
      const validatedData = CreatePaymentMethodSchema.parse(req.body);
      const method = await paymentService.createPaymentMethod(validatedData);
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
      const validatedData = CreatePaymentPlanSchema.parse(req.body);
      const plan = await paymentService.createPaymentPlan(validatedData);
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

  // Payments
  async createPayment(req: Request, res: Response) {
    try {
      const validatedData = CreatePaymentSchema.parse(req.body);
      const payment = await paymentService.createPayment(validatedData);
      res.status(201).json({ 
        success: true, 
        data: payment,
        message: 'Payment created successfully' 
      });
    } catch (error: any) {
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
      const validatedData = UpdatePaymentSchema.parse(req.body);
      const payment = await paymentService.updatePayment(req.params.id, validatedData);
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
      const stats = await paymentService.getPaymentStatistics();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
};