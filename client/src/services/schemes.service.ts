import { api } from './api';
import type { ApiResponse } from '@/types/api';

export interface EligibilityRules {
  summary: string;
  criteria: string[];
}

export interface SchemeItem {
  id: string;
  name: string;
  category: string;
  summary: string;
  matchScore: number;
  matchReasons: string[];
  confidence: string;
  recommended: boolean;
  tags: string[];
  slug: string;
  state: string;
  benefits: string[];
  requiredDocuments: string[];
  officialWebsite: string;
  isCentralScheme: boolean;
  eligibilityRules: any;
  applicationSteps: string[];
}

export interface SchemesResponse {
  eligible: SchemeItem[];
  needsInfo: SchemeItem[];
  notEligible: SchemeItem[];
  readinessScore: number;
  profileCompletion: number;
  statistics: {
    eligibleCount: number;
    needsInfoCount: number;
    documentsRequired: number;
  };
  topMatch?: SchemeItem;
  saved: SchemeItem[];
}

export async function fetchSchemes() {
  const response = await api.get<ApiResponse<SchemesResponse>>('/schemes');
  return response.data.data ?? { 
    eligible: [], needsInfo: [], notEligible: [], 
    readinessScore: 0, profileCompletion: 0, 
    statistics: { eligibleCount: 0, needsInfoCount: 0, documentsRequired: 0 }, 
    saved: [] 
  };
}

export interface SchemeExplanation {
  whyEligible: string;
  missingRequirements: string[];
  benefitsSummary: string;
  documentChecklist: string[];
  applicationGuide: string[];
  estimatedProcessingTime: string;
  matchScore: number;
  officialWebsite: string;
}

export async function fetchSchemeExplanation(slug: string, language: string = 'English'): Promise<SchemeExplanation> {
  const response = await api.get<ApiResponse<SchemeExplanation>>(`/schemes/${slug}/explain`, {
    params: { language },
  });
  return response.data.data!;
}
