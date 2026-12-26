import { motion } from 'framer-motion';
import { useReducedMotionPref } from '../hooks/useReducedMotion';

export default function Reveal({
  children,
  className = '',
  delay = 0,
  y = 28,
  as = 'div',
}) {
  const reducedMotion = useReducedMotionPref();
  const canObserve =
    typeof window === 'undefined' || typeof window.IntersectionObserver === 'function';

  if (reducedMotion || !canObserve) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = motion[as] || motion.div;

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay }}
    >
      {children}
    </MotionTag>
  );
}
