import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ReactLenis, useLenis } from 'lenis/react';
import { motion, useScroll, useSpring } from 'framer-motion';

const ProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#C8B6A6] z-[100]"
    />
  );
};

const RouteScrollReset: React.FC = () => {
  const { pathname } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
  }, [pathname, lenis]);
  return null;
};

export const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <ReactLenis root options={{ lerp: 0.09, smoothWheel: true }} />
    <RouteScrollReset />
    <ProgressBar />
    {children}
  </>
);
