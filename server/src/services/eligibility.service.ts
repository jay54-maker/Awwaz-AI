export interface EvaluatedScheme {
  id: string;
  name: string;
  category: string;
  summary: string;
  matchScore: number;
  matchReasons: string[];
  recommended: boolean;
  confidence: string;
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

export interface EligibilityResult {
  eligible: EvaluatedScheme[];
  needsInfo: EvaluatedScheme[];
  notEligible: EvaluatedScheme[];
  readinessScore: number;
  profileCompletion: number;
  statistics: {
    eligibleCount: number;
    needsInfoCount: number;
    documentsRequired: number;
  };
  topMatch?: EvaluatedScheme;
}

export function calculateProfileCompletion(profile: any): number {
  if (!profile) return 0;
  const fields = [
    'name', 'age', 'gender', 'occupation', 'income', 
    'state', 'district', 'education', 'maritalStatus', 
    'farmer', 'student', 'widow', 'disability', 'landOwner', 'preferredLanguage'
  ];
  let filled = 0;
  for (const field of fields) {
    if (profile[field] !== undefined && profile[field] !== null && profile[field] !== '') {
      filled++;
    }
  }
  return Math.round((filled / fields.length) * 100);
}

export function sameText(left?: string | null, right?: string | null) {
  return Boolean(left && right && left.trim().toLowerCase() === right.trim().toLowerCase());
}

export function parseIncome(value?: string | null) {
  if (!value) return null;
  const normalized = value.toLowerCase().replace(/,/g, '');
  const amount = Number(normalized.match(/\d+(\.\d+)?/)?.[0]);
  if (Number.isNaN(amount)) return null;
  if (normalized.includes('lakh')) return amount * 100000;
  if (normalized.includes('k')) return amount * 1000;
  return amount;
}

export function evaluateScheme(scheme: any, profile: any): { score: number; reasons: string[], confidence: string } {
  if (!profile) return { score: 20, reasons: ['Base score applied because no profile data is available.'], confidence: 'Low' };

  const reasons: string[] = [];

  // Stage 1: Mandatory Eligibility Filter
  if (scheme.student && !profile.student) {
    return { score: 0, reasons: ['Not eligible because this scheme is strictly for students.'], confidence: 'None' };
  }
  if (scheme.farmer && !profile.farmer) {
    return { score: 0, reasons: ['Not eligible because this scheme is strictly for farmers.'], confidence: 'None' };
  }
  if (scheme.widow && !profile.widow) {
    return { score: 0, reasons: ['Not eligible because this scheme is strictly for widows.'], confidence: 'None' };
  }
  if (scheme.disability && !profile.disability) {
    return { score: 0, reasons: ['Not eligible because this scheme requires disability status.'], confidence: 'None' };
  }
  if (scheme.gender && scheme.gender !== 'Any' && !sameText(scheme.gender, profile.gender)) {
    return { score: 0, reasons: [`Not eligible because this scheme is only for ${scheme.gender}s.`], confidence: 'None' };
  }
  if (!scheme.isCentralScheme && scheme.state && !sameText(scheme.state, profile.state)) {
    return { score: 0, reasons: [`Not eligible because this scheme requires residency in ${scheme.state}.`], confidence: 'None' };
  }

  const income = parseIncome(profile.income);
  if (scheme.incomeLimit && income !== null && income > scheme.incomeLimit) {
    return { score: 0, reasons: [`Not eligible because annual income exceeds the maximum limit of ₹${scheme.incomeLimit.toLocaleString()}.`], confidence: 'None' };
  }
  if (typeof profile.age === 'number' && scheme.minimumAge && profile.age < scheme.minimumAge) {
    return { score: 0, reasons: [`Not eligible because age is below the minimum requirement of ${scheme.minimumAge}.`], confidence: 'None' };
  }
  if (typeof profile.age === 'number' && scheme.maximumAge && profile.age > scheme.maximumAge) {
    return { score: 0, reasons: [`Not eligible because age is above the maximum limit of ${scheme.maximumAge}.`], confidence: 'None' };
  }

  // Stage 2: Weighted Scoring
  let score = 20;

  if (scheme.isCentralScheme) {
    score += 10;
    reasons.push('Central Government scheme available nationwide.');
  } else if (sameText(scheme.state, profile.state)) {
    score += 15;
    reasons.push(`State matched: ${scheme.state}.`);
  }

  if (scheme.farmer && profile.farmer) {
    score += 15;
    reasons.push('Farmer occupation strictly matched.');
  }
  if (scheme.student && profile.student) {
    score += 15;
    reasons.push('Student status strictly matched.');
  }
  if (scheme.widow && profile.widow) {
    score += 15;
    reasons.push('Widow status strictly matched.');
  }
  if (scheme.disability && profile.disability) {
    score += 15;
    reasons.push('Disability requirement strictly matched.');
  }
  if (scheme.gender && scheme.gender !== 'Any' && sameText(scheme.gender, profile.gender)) {
    score += 10;
    reasons.push(`Gender requirement matched (${scheme.gender}).`);
  }
  if (scheme.occupation && scheme.occupation.length > 0 && profile.occupation && scheme.occupation.some((occ: string) => sameText(occ, profile.occupation))) {
    score += 15;
    reasons.push(`Occupation matched (${profile.occupation}).`);
  }
  if (income !== null && scheme.incomeLimit && income <= scheme.incomeLimit) {
    score += 10;
    reasons.push('Income is verified to be below the maximum limit.');
  }
  if (typeof profile.age === 'number' && scheme.minimumAge && profile.age >= scheme.minimumAge) {
    score += 5;
    reasons.push('Age meets the minimum requirement.');
  }
  if (typeof profile.age === 'number' && scheme.maximumAge && profile.age <= scheme.maximumAge) {
    score += 5;
    reasons.push('Age is within the maximum limit.');
  }

  score = Math.min(score, 98);

  let confidence = 'Needs Information';
  if (score >= 90) confidence = 'Very High (★★★★★)';
  else if (score >= 80) confidence = 'High (★★★★☆)';
  else if (score >= 70) confidence = 'Medium (★★★☆☆)';
  else if (score >= 50) confidence = 'Low (★★☆☆☆)';

  return { score, reasons, confidence };
}

export function buildTags(scheme: any) {
  return [
    scheme.category,
    scheme.isCentralScheme ? 'Central' : scheme.state,
    scheme.farmer ? 'Farmer' : '',
    scheme.student ? 'Student' : '',
    scheme.widow ? 'Widow' : '',
    scheme.disability ? 'Disability' : '',
    ...(scheme.occupation ?? []),
  ].filter(Boolean);
}

export function calculateReadinessScore(
  profileCompletion: number,
  mandatoryFieldsPresent: number,
  eligibleCount: number,
  documentsReadyCount: number
): number {
  // 40% Profile completion
  const profileScore = profileCompletion * 0.40;
  
  // 25% Mandatory fields (e.g. out of 5 core fields: age, state, gender, income, occupation)
  const mandatoryScore = (Math.min(mandatoryFieldsPresent, 5) / 5) * 25;
  
  // 20% Eligible schemes (maxes out at 3 eligible schemes)
  const eligibleScore = (Math.min(eligibleCount, 3) / 3) * 20;
  
  // 15% Documents ready (ratio of available vs required documents, or simply if we have required docs listed)
  const documentsScore = documentsReadyCount > 0 ? 15 : 0;
  
  return Math.round(profileScore + mandatoryScore + eligibleScore + documentsScore);
}

export function evaluateCitizenSchemes(profile: any, schemes: any[]): EligibilityResult {
  const allMatched: EvaluatedScheme[] = [];
  
  for (const scheme of schemes) {
    const { score, reasons, confidence } = evaluateScheme(scheme, profile);
    const tags = buildTags(scheme);
    
    allMatched.push({
      id: scheme.slug,
      name: scheme.name,
      category: scheme.category,
      summary: scheme.description,
      matchScore: score,
      matchReasons: reasons,
      confidence,
      recommended: score >= 75,
      tags,
      slug: scheme.slug,
      state: scheme.state,
      benefits: scheme.benefits,
      requiredDocuments: scheme.requiredDocuments,
      officialWebsite: scheme.officialWebsite,
      isCentralScheme: scheme.isCentralScheme,
      eligibilityRules: scheme.eligibilityRules,
      applicationSteps: scheme.applicationSteps,
    });
  }

  const validSchemes = allMatched.filter(s => s.matchScore > 0);
  validSchemes.sort((a, b) => b.matchScore - a.matchScore || a.name.localeCompare(b.name));

  const eligible = validSchemes.filter(s => s.matchScore >= 75);
  const needsInfo = validSchemes.filter(s => s.matchScore >= 50 && s.matchScore < 75);
  const notEligible = allMatched.filter(s => s.matchScore === 0);

  const profileCompletion = calculateProfileCompletion(profile);
  
  let mandatoryFieldsPresent = 0;
  if (profile) {
    if (profile.state) mandatoryFieldsPresent++;
    if (profile.age !== undefined && profile.age !== null) mandatoryFieldsPresent++;
    if (profile.gender) mandatoryFieldsPresent++;
    if (profile.income) mandatoryFieldsPresent++;
    if (profile.occupation) mandatoryFieldsPresent++;
  }

  const docsSet = new Set<string>();
  for (const s of eligible.slice(0, 3)) {
    if (s.requiredDocuments) {
      for (const d of s.requiredDocuments) {
        docsSet.add(d);
      }
    }
  }
  const documentsRequired = docsSet.size;

  const readinessScore = calculateReadinessScore(
    profileCompletion,
    mandatoryFieldsPresent,
    eligible.length,
    documentsRequired
  );

  return {
    eligible,
    needsInfo,
    notEligible,
    readinessScore,
    profileCompletion,
    statistics: {
      eligibleCount: eligible.length,
      needsInfoCount: needsInfo.length,
      documentsRequired
    },
    topMatch: eligible.length > 0 ? eligible[0] : (needsInfo.length > 0 ? needsInfo[0] : undefined)
  };
}
