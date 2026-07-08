import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, MessageSquare, Search, ShieldCheck, Sparkles, TrendingUp, CheckCircle2 } from 'lucide-react';
import { PageTransition } from '@/components/PageTransition';
import { ProfileCard } from '@/components/ProfileCard';
import { StatCard } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { fetchReports } from '@/services/reports.service';
import { useProfileContext } from '@/context/ProfileContext';

export function Dashboard() {
  const { user } = useAuth();
  const { schemes, loading: profileLoading } = useProfileContext();
  const { profileCompletion, statistics, topMatch, saved } = schemes;
  const [reportsCount, setReportsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        const reportsResponse = await fetchReports();
        setReportsCount(reportsResponse.length);
      } catch {
        setError('Unable to load dashboard insights right now.');
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const isLoading = loading || profileLoading;
  const highestMatch = topMatch?.matchScore ?? 0;
  const topSchemeName = topMatch?.name ?? 'None';
  
  const stats = [
    { label: 'Highest Match', value: `${highestMatch}%`, trend: highestMatch > 0 ? `Top scheme: ${topSchemeName}` : 'No matches yet', icon: ShieldCheck },
    { label: 'Profile Completion', value: `${profileCompletion}%`, trend: profileCompletion < 100 ? 'Chat to improve profile' : 'Profile fully updated', icon: Sparkles },
    { label: 'Reports generated', value: `${reportsCount}`, trend: 'Export PDF summaries', icon: FileText },
  ];

  const activities = [
    `Profile completion is at ${profileCompletion}%`,
    statistics.eligibleCount > 0 ? `${statistics.eligibleCount} eligible schemes matched based on your profile` : 'Update your profile to find eligible schemes',
    saved.length > 0 ? `${saved.length} schemes saved for review` : 'No schemes saved yet',
    reportsCount > 0 ? `Generated ${reportsCount} PDF report(s)` : 'Generate a report to track your eligibility offline',
  ].filter(Boolean);

  const pipelineSteps = [
    { name: 'Profile review', active: profileCompletion >= 40 },
    { name: 'Scheme match', active: statistics.eligibleCount > 0 },
    { name: 'Document prep', active: saved.length > 0 },
    { name: 'Submission ready', active: reportsCount > 0 },
  ];

  return (
    <PageTransition>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="glass relative overflow-hidden rounded-[24px] p-6 sm:p-8">
            <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-orange-400/20 blur-3xl" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-medium text-orange-200">Good to see you</p>
                <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Welcome, {user?.name ?? 'Citizen'}</h1>
                <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                  Your eligibility workspace is ready. Continue a chat, review matches, or generate a clean report for your next application.
                </p>
              </div>
              <Button asChild size="lg">
                <Link to="/chat">
                  Ask AWAAZ <MessageSquare className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </section>

          {error ? (
            <div className="glass rounded-[20px] border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-3">
            {isLoading
              ? [0, 1, 2].map((item) => <Skeleton key={item} className="h-28" />)
              : stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
          </div>

          <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="glass rounded-[20px] p-5">
              <h2 className="text-lg font-semibold text-white">Quick Actions</h2>
              <div className="mt-5 grid gap-3">
                {[
                  { label: 'Start eligibility chat', href: '/chat', icon: MessageSquare },
                  { label: 'Browse matched schemes', href: '/schemes', icon: Search },
                  { label: 'Create PDF report', href: '/reports', icon: FileText },
                ].map((action) => (
                  <Link
                    key={action.label}
                    to={action.href}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-orange-300/30 hover:bg-white/[0.07]"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-white">
                      <action.icon className="h-5 w-5 text-orange-200" />
                      {action.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass rounded-[20px] p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
                <TrendingUp className="h-5 w-5 text-orange-200" />
              </div>
              <div className="mt-5 space-y-3">
                {isLoading
                  ? [0, 1, 2].map((item) => <Skeleton key={item} className="h-14" />)
                  : activities.map((activity, index) => (
                      <motion.div
                        key={activity}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.06 }}
                        className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-4"
                      >
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-300/15 text-sm text-orange-100">
                          {index + 1}
                        </span>
                        <p className="text-sm text-slate-200">{activity}</p>
                      </motion.div>
                    ))}
              </div>
            </div>
          </section>

          <section className="glass rounded-[20px] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Eligibility pipeline</h2>
              <span className="text-sm text-muted-foreground">Live preview</span>
            </div>
            <div className="grid gap-3 md:grid-cols-4">
              {isLoading ? [0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-24" />) : pipelineSteps.map((step) => (
                <div 
                  key={step.name} 
                  className={`rounded-[20px] border p-4 text-sm transition-all duration-300 ${
                    step.active 
                      ? 'border-orange-500/30 bg-orange-500/10 text-orange-200' 
                      : 'border-white/10 bg-white/[0.04] text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {step.active && <CheckCircle2 className="h-4 w-4" />}
                    {step.name}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <ProfileCard />
      </div>
    </PageTransition>
  );
}
