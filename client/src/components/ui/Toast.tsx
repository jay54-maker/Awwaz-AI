import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export function ToastViewport() {
  const { toasts } = useToast();

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = toast.type === 'success' ? CheckCircle2 : XCircle;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.98 }}
              className="glass flex items-start gap-3 rounded-2xl p-4"
              role="status"
            >
              <Icon className={toast.type === 'success' ? 'mt-0.5 h-5 w-5 text-emerald-300' : 'mt-0.5 h-5 w-5 text-red-300'} />
              <div>
                <p className="font-medium text-white">{toast.title}</p>
                {toast.description ? <p className="text-sm text-muted-foreground">{toast.description}</p> : null}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
