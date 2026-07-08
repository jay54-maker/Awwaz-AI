import { Bell, Globe2, Lock, MoonStar, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';

const settingsCards = [
  { title: 'Language preferences', description: 'Switch between English, Hindi, and Marathi.', icon: Globe2, badge: 'Ready' },
  { title: 'Notifications', description: 'Get reminders for scheme updates and report milestones.', icon: Bell, badge: 'On' },
  { title: 'Security', description: 'Protect your account with a strong password and saved session.', icon: Lock, badge: 'Protected' },
];

export function Settings() {
  return (
    <PageTransition>
      <section className="space-y-5">
        <div>
          <p className="text-sm font-medium text-orange-200">Settings</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Workspace Settings</h1>
          <p className="mt-2 text-sm text-muted-foreground">Customize your AWAAZ experience across languages and privacy.</p>
        </div>

        <div className="glass rounded-[24px] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-orange-200">Theme</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Dark mode is active</h2>
              <p className="mt-2 text-sm text-muted-foreground">The interface is optimized for low-light focus and readability.</p>
            </div>
            <Button variant="secondary">
              <MoonStar className="h-4 w-4" /> Dark mode
            </Button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {settingsCards.map((item, index) => (
            <motion.article key={item.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="glass rounded-[20px] p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-2xl bg-orange-400/10 p-3 text-orange-200">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">{item.badge}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <div className="mt-5 flex items-center gap-2 text-sm text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Synced with your account
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
