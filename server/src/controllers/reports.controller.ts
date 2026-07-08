import type { RequestHandler } from 'express';
import { Conversation } from '../models/conversation.model.js';
import { Profile } from '../models/profile.model.js';
import { Scheme } from '../models/scheme.model.js';
import { evaluateCitizenSchemes } from '../services/eligibility.service.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { generatePdfReport } from '../services/pdf.service.js';

export const reportsHealth: RequestHandler = (_req, res) => {
  res.json({ success: true, message: 'Reports route ready' });
};

export const getReports: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user?.id }).lean();
    const conversationCount = await Conversation.countDocuments({ user: req.user?.id });
    res.json({
      success: true,
      message: 'Reports loaded',
      data: [
        {
          id: 'eligibility-summary',
          title: 'Eligibility Summary',
          description: 'Review your current profile fit with government schemes.',
          details: profile ? `${profile.name ?? 'Citizen'} has ${conversationCount} guided conversations.` : 'Start a chat to generate recommendations.',
        },
        {
          id: 'document-checklist',
          title: 'Document Checklist',
          description: 'Prepare your documents for the most likely schemes.',
          details: profile
            ? `Based on your state and income, key documents include identity proof, income certificate, and address proof.`
            : 'Complete your profile to generate documents.',
        },
        {
          id: 'application-roadmap',
          title: 'Application Roadmap',
          description: 'Step-by-step guidance for your next application.',
          details: 'AWAAZ AI creates a clear next step plan with document, eligibility, and submission tips.',
        },
      ],
    });
  } catch (error) {
    next(error);
  }
};

export const generateReportPdf: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user?.id }).lean();
    const schemes = await Scheme.find().lean();
    
    const evaluationResult = evaluateCitizenSchemes(profile, schemes);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Awaaz-AI-Report.pdf"');
    
    await generatePdfReport(profile || {}, evaluationResult, res);
  } catch (error) {
    next(error);
  }
};

