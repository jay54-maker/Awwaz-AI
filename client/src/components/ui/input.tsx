import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, rightElement, id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <div className="space-y-2">
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-slate-200">
            {label}
          </label>
        ) : null}
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            className={cn(
              'focus-ring h-12 w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 text-sm text-white placeholder:text-slate-500',
              rightElement && 'pr-12',
              error && 'border-red-400/70',
              className,
            )}
            aria-invalid={Boolean(error)}
            {...props}
          />
          {rightElement ? <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div> : null}
        </div>
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
