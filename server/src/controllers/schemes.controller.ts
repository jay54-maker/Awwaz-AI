import type { RequestHandler } from 'express';
import { generateSchemeExplanation } from '../services/gemini.service.js';
import { Profile } from '../models/profile.model.js';
import { Scheme } from '../models/scheme.model.js';
import { evaluateCitizenSchemes, evaluateScheme } from '../services/eligibility.service.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const schemesHealth: RequestHandler = (_req, res) => {
  res.json({ success: true, message: 'Schemes route ready' });
};

export const getSchemes: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const [profile, schemes] = await Promise.all([
      Profile.findOne({ user: req.user?.id }).lean(),
      Scheme.find().sort({ isCentralScheme: -1, category: 1, name: 1 }).lean(),
    ]);

    const result = evaluateCitizenSchemes(profile, schemes);

    const saved = result.eligible.filter((scheme) => scheme.matchScore >= 88).slice(0, 3);

    res.json({
      success: true,
      message: 'Schemes loaded',
      data: {
        ...result,
        saved,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const explainScheme: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const { slug } = req.params;
    const language = (req.query.language as string) || 'English';

    const [profile, scheme] = await Promise.all([
      Profile.findOne({ user: req.user?.id }).lean(),
      Scheme.findOne({ slug }).lean(),
    ]);

    if (!scheme) {
      res.status(404).json({ success: false, message: 'Scheme not found' });
      return;
    }

    const { score: matchScore, reasons: matchReasons } = evaluateScheme(scheme, profile);

    const explanation = await generateSchemeExplanation({
      schemeName: scheme.name,
      schemeDescription: scheme.description,
      matchScore,
      matchReasons,
      eligibilityRules: scheme.eligibilityRules,
      benefits: scheme.benefits,
      requiredDocuments: scheme.requiredDocuments,
      applicationSteps: scheme.applicationSteps,
      userProfile: profile ?? {},
      language,
    });

    res.json({
      success: true,
      message: 'Explanation generated',
      data: {
        ...explanation,
        matchScore,
        officialWebsite: scheme.officialWebsite,
      },
    });
  } catch (error) {
    next(error);
  }
};
