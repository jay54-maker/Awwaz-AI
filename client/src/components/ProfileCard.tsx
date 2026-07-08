import { CheckCircle2, UserRound, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfileContext } from '@/context/ProfileContext';

export function ProfileCard() {
  const { user } = useAuth();
  const { schemes, completionScore, loading } = useProfileContext();

  return (
    <aside className="space-y-4">
      <section className="glass rounded-[20px] p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-300 to-orange-600">
            <UserRound className="h-6 w-6 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{user?.name ?? 'Awaaz User'}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email ?? 'citizen@awaaz.ai'}</p>
          </div>
        </div>
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Profile completion</span>
            <span className="font-medium text-white">{completionScore}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10">
            <div 
              className="h-2 rounded-full bg-gradient-to-r from-[#FF9933] to-[#FF6B00] transition-all duration-500" 
              style={{ width: `${completionScore}%` }}
            />
          </div>
        </div>
      </section>
      <section className="glass rounded-[20px] p-5">
        <h3 className="font-semibold text-white">Recent Schemes</h3>
        <div className="mt-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-orange-400" />
            </div>
          ) : schemes.eligible.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-2">No matched schemes yet.</p>
          ) : (
            schemes.eligible.slice(0, 3).map((scheme) => (
              <div key={scheme.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span className="text-sm text-slate-200 line-clamp-1" title={scheme.name}>
                  {scheme.name}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </aside>
  );
}
