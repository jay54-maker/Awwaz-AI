import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.28 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
