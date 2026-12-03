import React from 'react';
import { ReactLenis } from 'lenis/react';
import { motion, useScroll, useSpring } from 'framer-motion';

const ProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-sand z-[100]"
    />
  );
};

export const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <ReactLenis root options={{ lerp: 0.09, smoothWheel: true }} />
    <ProgressBar />
    {children}
  </>
);
