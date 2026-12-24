import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';

/** Wraps pages that use framer-motion, so the others don't have to download it. */
export default function MotionPage({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
