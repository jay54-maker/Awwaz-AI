import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader } from './ui/Loader';
import { Modal } from './ui/Modal';
import { loginRequest, signupRequest } from '@/services/auth.service';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';

type AuthMode = 'login' | 'signup';

interface AuthFormValues {
  name: string;
  email: string;
  password: string;
  remember: boolean;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useToast();
  const isSignup = mode === 'signup';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    defaultValues: { name: '', email: '', password: '', remember: true },
  });

  const password = watch('password');
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  async function onSubmit(values: AuthFormValues) {
    try {
      const result = isSignup
        ? await signupRequest({ name: values.name, email: values.email, password: values.password })
        : await loginRequest({ email: values.email, password: values.password });

      const token = result.data?.token;
      if (!token) {
        throw new Error('Authentication token missing from server response');
      }

      login(
        token,
        result.data?.user ?? { name: values.name || values.email.split('@')[0], email: values.email },
        values.remember,
      );
      showToast({
        type: 'success',
        title: isSignup ? 'Account created' : 'Welcome back',
        description: 'Your AWAAZ AI workspace is ready.',
      });
      const state = location.state as { from?: { pathname?: string } } | null;
      navigate(state?.from?.pathname ?? '/dashboard', { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Please try again.';
      showToast({ type: 'error', title: 'Authentication failed', description: message });
    }
  }

  return (
    <section className="container grid min-h-screen items-center gap-10 pt-28 lg:grid-cols-[0.95fr_1.05fr]">
      <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:block">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-300/10 px-4 py-2 text-sm text-orange-100">
          <Sparkles className="h-4 w-4" />
          Secure citizen workspace
        </p>
        <h1 className="max-w-xl text-5xl font-semibold leading-tight text-white">
          Government scheme discovery, made personal.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">
          Save your profile, resume conversations, and generate reports that make the application journey simpler.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass mx-auto w-full max-w-md rounded-[24px] p-6 sm:p-8"
      >
        <div className="mb-8">
          <p className="text-sm font-medium text-orange-200">{isSignup ? 'Create account' : 'Login'}</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">
            {isSignup ? 'Start with AWAAZ AI' : 'Welcome back'}
          </h2>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
          {isSignup ? (
            <Input
              label="Full name"
              placeholder="Enter your name"
              error={errors.name?.message}
              {...register('name', { required: 'Full name is required' })}
            />
          ) : null}
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
            })}
          />
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter password"
            error={errors.password?.message}
            rightElement={
              <button type="button" className="text-muted-foreground hover:text-white" onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })}
          />

          {isSignup ? (
            <div>
              <div className="flex gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={cn('h-2 flex-1 rounded-full bg-white/10', index < strength.score && strength.color)}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{strength.label}</p>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 text-sm">
            <label className="flex items-center gap-2 text-muted-foreground">
              <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-white/10 accent-[#FF9933]" {...register('remember')} />
              Remember me
            </label>
            {!isSignup ? (
              <button type="button" className="text-orange-200 hover:text-orange-100" onClick={() => setForgotOpen(true)}>
                Forgot password?
              </button>
            ) : null}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader /> : null}
            {isSignup ? 'Create Account' : 'Login'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignup ? 'Already have an account?' : 'New to AWAAZ AI?'}{' '}
          <Link className="font-medium text-orange-200 hover:text-orange-100" to={isSignup ? '/login' : '/signup'}>
            {isSignup ? 'Login' : 'Create account'}
          </Link>
        </p>
      </motion.div>

      <Modal open={forgotOpen} title="Reset password" onClose={() => setForgotOpen(false)}>
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Enter your email and AWAAZ AI will send reset instructions when password recovery is connected.
          </p>
          <Input label="Email address" placeholder="you@example.com" rightElement={<Mail className="h-4 w-4 text-muted-foreground" />} />
          <Button
            className="w-full"
            onClick={() => {
              setForgotOpen(false);
              showToast({ type: 'success', title: 'Reset link queued', description: 'Password recovery UI is ready.' });
            }}
          >
            Send Reset Link
          </Button>
        </div>
      </Modal>
    </section>
  );
}

function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: Math.max(score, 1), label: 'Password strength: weak', color: 'bg-red-400' };
  if (score <= 3) return { score, label: 'Password strength: good', color: 'bg-orange-300' };
  return { score, label: 'Password strength: excellent', color: 'bg-emerald-300' };
}
