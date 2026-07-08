import { cn } from '@/lib/utils';

export function Loader({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white',
        className,
      )}
      aria-label="Loading"
    />
  );
}

export function TypingDots() {
  return (
    <span className="flex items-center gap-1" aria-label="Typing">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"
          style={{ animationDelay: `${index * 120}ms` }}
        />
      ))}
    </span>
  );
}
