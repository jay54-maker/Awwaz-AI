import { Router } from 'express';
import { getReports, reportsHealth, generateReportPdf } from '../controllers/reports.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const reportsRouter = Router();

reportsRouter.get('/health', requireAuth, reportsHealth);
reportsRouter.get('/pdf', requireAuth, generateReportPdf);
reportsRouter.get('/', requireAuth, getReports);

