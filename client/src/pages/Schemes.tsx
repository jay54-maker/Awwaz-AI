import { useEffect, useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Filter, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { type SchemeItem } from '@/services/schemes.service';
import { Skeleton } from '@/components/ui/Skeleton';
import { SchemeDetailsDrawer } from '@/components/SchemeDetailsDrawer';
import { useProfileContext } from '@/context/ProfileContext';

export function Schemes() {
  const { schemes: contextSchemes, loading, error } = useProfileContext();
  const schemes = contextSchemes.eligible;
  const needsInfo = contextSchemes.needsInfo;
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<SchemeItem | null>(null);

  // Handle query parameter slug for deep linking
  useEffect(() => {
    if (schemes.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('slug');
      if (slug) {
        const found = schemes.find((s) => s.slug === slug);
        if (found) {
          setSelectedScheme(found);
        }
      }
    }
  }, [schemes]);

  const savedSchemes = useMemo(() => schemes.filter((scheme) => savedIds.includes(scheme.id)), [savedIds, schemes]);

  return (
    <PageTransition>
      <Header title="Eligible Schemes" subtitle="High-confidence matches based on your profile." />
      {error ? <div className="mt-4 rounded-[20px] border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div> : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? [0, 1, 2].map((item) => <Skeleton key={item} className="h-44" />)
          : schemes.length === 0
            ? <EmptyState />
            : schemes.map((scheme) => (
                <motion.article
                  key={scheme.id}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedScheme(scheme)}
                  className="glass rounded-[20px] p-5 cursor-pointer hover:border-orange-400/30 transition-all duration-200"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-200">
                      {scheme.matchScore}% match
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Save scheme"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSavedIds((current) =>
                          current.includes(scheme.id) ? current.filter((id) => id !== scheme.id) : [...current, scheme.id]
                        );
                      }}
                    >
                      <Bookmark className={`h-4 w-4 ${savedIds.includes(scheme.id) ? 'fill-orange-300 text-orange-300' : ''}`} />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-orange-200">
                    <Sparkles className="h-4 w-4" />
                    {scheme.category}
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-white">{scheme.name}</h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{scheme.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {scheme.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-sm text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Document checklist available
                  </div>
                </motion.article>
              ))}
      </div>

      {needsInfo.length > 0 ? (
        <section className="mt-12">
          <Header title="Needs More Information" subtitle="These schemes might be a match, but require more profile details." />
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {needsInfo.map((scheme) => (
              <motion.article
                key={scheme.id}
                whileHover={{ y: -4 }}
                onClick={() => setSelectedScheme(scheme)}
                className="glass rounded-[20px] p-5 cursor-pointer opacity-80 hover:opacity-100 hover:border-orange-400/30 transition-all duration-200"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="rounded-full bg-orange-300/10 px-3 py-1 text-xs font-medium text-orange-200">
                    {scheme.matchScore}% match
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Save scheme"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSavedIds((current) =>
                        current.includes(scheme.id) ? current.filter((id) => id !== scheme.id) : [...current, scheme.id]
                      );
                    }}
                  >
                    <Bookmark className={`h-4 w-4 ${savedIds.includes(scheme.id) ? 'fill-orange-300 text-orange-300' : ''}`} />
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-sm text-orange-200">
                  <Sparkles className="h-4 w-4" />
                  {scheme.category}
                </div>
                <h2 className="mt-3 text-lg font-semibold text-white">{scheme.name}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{scheme.summary}</p>
              </motion.article>
            ))}
          </div>
        </section>
      ) : null}

      {savedSchemes.length > 0 ? (
        <section className="mt-8 glass rounded-[24px] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Saved Schemes</h2>
            <span className="text-sm text-muted-foreground">Pinned for later</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {savedSchemes.map((scheme) => (
              <div
                key={scheme.id}
                onClick={() => setSelectedScheme(scheme)}
                className="rounded-[20px] border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-200 cursor-pointer hover:bg-white/[0.08] hover:border-orange-300/20 transition-all duration-200"
              >
                <p className="font-semibold text-white">{scheme.name}</p>
                <p className="mt-2 text-muted-foreground">{scheme.summary}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Right-side details drawer / modal */}
      <SchemeDetailsDrawer
        scheme={selectedScheme}
        isOpen={selectedScheme !== null}
        onClose={() => setSelectedScheme(null)}
        isBookmarked={selectedScheme ? savedIds.includes(selectedScheme.id) : false}
        onToggleBookmark={() => {
          if (selectedScheme) {
            setSavedIds((current) =>
              current.includes(selectedScheme.id)
                ? current.filter((id) => id !== selectedScheme.id)
                : [...current, selectedScheme.id]
            );
          }
        }}
      />
    </PageTransition>
  );
}

function EmptyState() {
  return (
    <div className="md:col-span-2 xl:col-span-3 rounded-[24px] border border-dashed border-white/15 bg-white/[0.03] p-8 text-center text-sm text-slate-300">
      No schemes matched your profile yet. Continue the chat to improve the profile signals.
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-orange-200">Schemes</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">{title}</h1>
        <p className="mt-2 text-muted-foreground">{subtitle}</p>
      </div>
      <Button variant="secondary">
        <Filter className="h-4 w-4" />
        Filter
      </Button>
    </div>
  );
}
