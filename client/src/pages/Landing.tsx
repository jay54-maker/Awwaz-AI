import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileText,
  Gauge,
  Languages,
  Mic,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from 'lucide-react';
import { FeatureCard } from '@/components/FeatureCard';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { TypingDots } from '@/components/ui/Loader';

const features = [
  { title: 'Voice Conversation', description: 'Talk naturally and let AWAAZ capture the details that matter.', icon: Mic },
  { title: 'AI Eligibility', description: 'A guided engine maps your profile to relevant scheme rules.', icon: Gauge },
  { title: 'Multilingual Support', description: 'Designed for citizens across languages and access levels.', icon: Languages },
  { title: 'Document Checklist', description: 'Know exactly what documents are needed before applying.', icon: CheckCircle2 },
  { title: 'PDF Report', description: 'Export a polished eligibility report for offline help and records.', icon: FileText },
  { title: 'Personal Dashboard', description: 'Track saved schemes, profile completion, and next steps.', icon: UserRoundCheck },
];

const steps = ['Talk', 'AI understands', 'Eligibility Engine', 'Personalized Report'];

export function Landing() {
  return (
    <PageTransition>
      <section className="relative overflow-hidden pt-28">
        <div className="absolute left-1/2 top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="container grid min-h-[calc(100vh-7rem)] items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-300/10 px-4 py-2 text-sm text-orange-100"
            >
              <Sparkles className="h-4 w-4" />
              AI for Social Good
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="max-w-4xl text-5xl font-semibold leading-[1.03] tracking-normal text-white sm:text-6xl lg:text-7xl"
            >
              Find Every Government Scheme You Deserve.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="mt-6 max-w-2xl text-lg leading-8 text-slate-300"
            >
              Simply talk to AI. We'll identify every government scheme you're eligible for and guide you through the
              application process.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="mt-9 flex flex-wrap gap-4"
            >
              <Button asChild size="lg">
                <Link to="/signup">
                  Start Now <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/chat">View Demo</Link>
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="relative min-h-[520px]"
          >
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-orange-400/25 via-white/5 to-sky-400/10 blur-2xl" />
            <div className="glass relative mx-auto max-w-lg rounded-[28px] p-5">
              <div className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#FF9933] to-[#FF6B00]">
                      <Bot className="h-5 w-5 text-white" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">AWAAZ Assistant</p>
                      <p className="text-sm text-muted-foreground">Eligibility session live</p>
                    </div>
                  </div>
                  <TypingDots />
                </div>
                <div className="space-y-4">
                  <div className="max-w-[82%] rounded-3xl rounded-tl-md bg-white/10 p-4 text-sm leading-6 text-slate-200">
                    Tell me about your household, income, state, and education goals.
                  </div>
                  <div className="ml-auto max-w-[82%] rounded-3xl rounded-tr-md bg-gradient-to-r from-[#FF9933] to-[#FF6B00] p-4 text-sm leading-6 text-white">
                    I am from Rajasthan, my family income is below 2 lakh, and I need education support.
                  </div>
                  <div className="rounded-3xl rounded-tl-md bg-white/10 p-4 text-sm leading-6 text-slate-200">
                    Found 8 likely schemes. Creating your document checklist and report.
                  </div>
                </div>
              </div>
            </div>
            <FloatingCard className="left-0 top-16" title="8 schemes found" subtitle="3 high confidence matches" />
            <FloatingCard className="bottom-16 right-0" title="PDF ready" subtitle="Checklist included" />
          </motion.div>
        </div>
      </section>

      <section id="features" className="container py-20">
        <SectionHeader eyebrow="Features" title="Built for citizen-first discovery" />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      <section id="how-it-works" className="container py-20">
        <SectionHeader eyebrow="How it Works" title="From conversation to confident action" />
        <div className="mt-10 grid gap-4 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step} className="glass rounded-[20px] p-6">
              <p className="mb-5 text-sm font-semibold text-orange-200">0{index + 1}</p>
              <h3 className="text-xl font-semibold text-white">{step}</h3>
              {index < steps.length - 1 ? <p className="mt-5 text-3xl text-orange-300">↓</p> : null}
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="container py-20">
        <SectionHeader eyebrow="Testimonials" title="Designed for trust at national scale" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {['Clear, fast, and respectful for first-time applicants.', 'The report flow makes outreach teams dramatically more effective.', 'A strong foundation for multilingual scheme access.'].map(
            (quote, index) => (
              <article key={quote} className="glass rounded-[20px] p-6">
                <ShieldCheck className="mb-5 h-6 w-6 text-orange-300" />
                <p className="leading-7 text-slate-200">"{quote}"</p>
                <p className="mt-5 text-sm text-muted-foreground">Hackathon reviewer {index + 1}</p>
              </article>
            ),
          )}
        </div>
      </section>

      <footer className="border-t border-white/10 py-10">
        <div className="container flex flex-col gap-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p className="font-semibold text-white">AWAAZ AI</p>
          <p>Your AI Government Scheme Assistant</p>
        </div>
      </footer>
    </PageTransition>
  );
}

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-300">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
    </div>
  );
}

function FloatingCard({ title, subtitle, className }: { title: string; subtitle: string; className: string }) {
  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className={`glass absolute hidden rounded-[20px] p-4 lg:block ${className}`}
    >
      <p className="font-semibold text-white">{title}</p>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </motion.div>
  );
}
