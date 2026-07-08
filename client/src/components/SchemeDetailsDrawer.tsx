import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bookmark,
  Copy,
  Share2,
  ExternalLink,
  CheckCircle2,
  FileText,
  Calendar,
  Building,
  Check,
  Award,
  AlertTriangle,
  Clock,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '@/context/ToastContext';
import type { SchemeItem } from '@/services/schemes.service';
import { fetchSchemeExplanation, type SchemeExplanation } from '@/services/schemes.service';

interface SchemeDetailsDrawerProps {
  scheme: SchemeItem | null;
  isOpen: boolean;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

export function SchemeDetailsDrawer({
  scheme,
  isOpen,
  onClose,
  isBookmarked,
  onToggleBookmark,
}: SchemeDetailsDrawerProps) {
  const toast = useToast();
  const [explanation, setExplanation] = useState<SchemeExplanation | null>(null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [explanationError, setExplanationError] = useState(false);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Fetch AI explanation when a scheme is opened
  useEffect(() => {
    if (!isOpen || !scheme) {
      setExplanation(null);
      setExplanationError(false);
      return;
    }

    let cancelled = false;
    async function loadExplanation() {
      setLoadingExplanation(true);
      setExplanationError(false);
      try {
        const data = await fetchSchemeExplanation(scheme!.slug);
        if (!cancelled) setExplanation(data);
      } catch {
        if (!cancelled) setExplanationError(true);
      } finally {
        if (!cancelled) setLoadingExplanation(false);
      }
    }

    loadExplanation();
    return () => { cancelled = true; };
  }, [isOpen, scheme?.slug]);

  if (!scheme) return null;

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/schemes?slug=${scheme.slug}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.showToast({
        type: 'success',
        title: 'Link Copied',
        description: 'Direct link to scheme copied to clipboard.',
      });
    } catch (error) {
      toast.showToast({
        type: 'error',
        title: 'Copy Failed',
        description: 'Could not copy link.',
      });
    }
  };

  const handleShare = async () => {
    const shareText = `Check out "${scheme.name}" on AWAAZ AI. Match score: ${scheme.matchScore}%. Check eligibility & apply here:`;
    const shareUrl = `${window.location.origin}/schemes?slug=${scheme.slug}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: scheme.name,
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        // Fallback if sharing was cancelled or failed
      }
    } else {
      // Fallback: Copy info to clipboard
      try {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        toast.showToast({
          type: 'success',
          title: 'Details Copied',
          description: 'Shareable details copied to clipboard.',
        });
      } catch (error) {
        toast.showToast({
          type: 'error',
          title: 'Share Failed',
          description: 'Could not share details.',
        });
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 flex h-full w-full flex-col border-l border-white/10 bg-slate-950/90 text-white shadow-2xl backdrop-blur-xl sm:max-w-xl"
          >
            {/* Header Area */}
            <div className="relative flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex flex-col gap-1 pr-10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-orange-400/10 px-3 py-0.5 text-xs font-semibold text-orange-200">
                    {scheme.category}
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                      scheme.isCentralScheme
                        ? 'bg-sky-400/10 text-sky-200'
                        : 'bg-emerald-400/10 text-emerald-200'
                    }`}
                  >
                    {scheme.isCentralScheme ? 'Central Scheme' : `State Scheme: ${scheme.state}`}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold tracking-tight">{scheme.name}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="absolute right-6 top-6 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Close details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Score section & Quick Stats */}
              <div className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 sm:grid-cols-2">
                <div className="flex flex-col justify-center">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Match Score</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-white">{scheme.matchScore}%</span>
                    <span className="text-sm font-semibold text-emerald-400">Match</span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-orange-400 to-orange-200"
                      style={{ width: `${scheme.matchScore}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2 justify-center border-t border-white/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Building className="h-4 w-4 text-orange-200 shrink-0" />
                    <span>Authority: {scheme.isCentralScheme ? 'Government of India' : scheme.state}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Calendar className="h-4 w-4 text-orange-200 shrink-0" />
                    <span>Deadline: Open / Verification Required</span>
                  </div>
                  {explanation && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Clock className="h-4 w-4 text-orange-200 shrink-0" />
                      <span>Processing: {explanation.estimatedProcessingTime}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Explanation Section */}
              {loadingExplanation && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-2xl border border-orange-400/20 bg-orange-500/5 px-5 py-4"
                >
                  <Loader2 className="h-5 w-5 animate-spin text-orange-400" />
                  <div>
                    <p className="text-sm font-medium text-orange-200">Generating AI explanation...</p>
                    <p className="text-xs text-slate-400 mt-0.5">Analyzing your profile against scheme criteria</p>
                  </div>
                </motion.div>
              )}

              {explanationError && (
                <div className="rounded-2xl border border-red-400/20 bg-red-500/5 px-5 py-4 text-sm text-red-200">
                  Unable to generate AI explanation. Showing standard details below.
                </div>
              )}

              {/* Why Eligible — AI Powered */}
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-base font-semibold text-orange-200">
                  <Award className="h-5 w-5" />
                  Why you match
                  {explanation && (
                    <span className="ml-auto flex items-center gap-1 rounded-full bg-orange-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-orange-300">
                      <Sparkles className="h-3 w-3" /> AI Explained
                    </span>
                  )}
                </h3>
                {explanation ? (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm leading-6 text-slate-300"
                  >
                    {explanation.whyEligible}
                  </motion.p>
                ) : (
                  <p className="text-sm leading-6 text-slate-300">
                    {scheme.eligibilityRules?.summary ||
                      'Matches your profile parameters, state verification, and eligibility criteria based on active conversations.'}
                  </p>
                )}
                <div className="rounded-2xl bg-white/[0.03] p-4 border border-white/5">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Matched Signals</p>
                  <div className="flex flex-wrap gap-2">
                    {scheme.tags.map((tag) => (
                      <span key={tag} className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs font-medium text-emerald-300">
                        <Check className="h-3.5 w-3.5" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Missing Requirements — AI Powered */}
              {explanation && explanation.missingRequirements.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <h3 className="flex items-center gap-2 text-base font-semibold text-amber-200">
                    <AlertTriangle className="h-5 w-5" />
                    Things to verify
                  </h3>
                  <ul className="space-y-2">
                    {explanation.missingRequirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-3 rounded-2xl border border-amber-400/10 bg-amber-500/5 px-4 py-3 text-sm text-amber-100">
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        <span className="leading-6">{req}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Benefits — AI enhanced summary + original list */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-orange-200">Benefits</h3>
                {explanation && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-2xl border border-emerald-400/15 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-200 leading-6"
                  >
                    {explanation.benefitsSummary}
                  </motion.div>
                )}
                <ul className="space-y-2.5">
                  {scheme.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-6">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Eligibility Criteria */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-orange-200">Eligibility Conditions</h3>
                <ul className="space-y-2.5">
                  {scheme.eligibilityRules?.criteria.map((criterion, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                      <div className="h-2 w-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                      <span className="leading-6">{criterion}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Documents — AI enhanced or original */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-orange-200">Required Documents</h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(explanation ? explanation.documentChecklist : scheme.requiredDocuments).map((doc, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200"
                    >
                      <FileText className="h-4 w-4 text-orange-200 shrink-0" />
                      <span className="line-clamp-2 leading-relaxed">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Application Process — AI enhanced or original */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-orange-200">Application Steps</h3>
                <ol className="space-y-4">
                  {(explanation ? explanation.applicationGuide : scheme.applicationSteps)?.map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-400/20 text-xs font-bold text-orange-300 border border-orange-400/30">
                        {i + 1}
                      </div>
                      <p className="text-sm leading-6 text-slate-300">{step}</p>
                    </li>
                  )) || (
                    <p className="text-sm text-slate-400 italic">No application steps listed. Apply on the portal.</p>
                  )}
                </ol>
              </div>

              {/* Processing Time */}
              {explanation && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                >
                  <Clock className="h-5 w-5 text-orange-200 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated Processing Time</p>
                    <p className="text-sm text-white mt-1">{explanation.estimatedProcessingTime}</p>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Action Bar / Footer Area */}
            <div className="border-t border-white/10 bg-slate-950/80 px-6 py-5 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                <Button variant="secondary" size="lg" className="w-full flex items-center justify-center gap-2 text-sm" onClick={onToggleBookmark}>
                  <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-orange-300 text-orange-300' : ''}`} />
                  {isBookmarked ? 'Saved' : 'Save'}
                </Button>
                <Button variant="secondary" size="lg" className="w-full flex items-center justify-center gap-2 text-sm" onClick={handleCopyLink}>
                  <Copy className="h-4 w-4" />
                  Copy Link
                </Button>
                <Button variant="secondary" size="lg" className="w-full flex items-center justify-center gap-2 text-sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </div>

              <Button asChild size="lg" className="w-full">
                <a
                  href={scheme.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  Visit Official Website <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
