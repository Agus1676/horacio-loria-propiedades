import React from 'react';
import { motion } from 'framer-motion';
import { Owners } from '../components/home/Owners';
import { EASE } from '../lib/motion';

export const Valuation: React.FC = () => {
  return (
    <div className="bg-paper text-obsidian pt-28">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-8 border-b border-hairline">
        <p className="mono-label text-obsidian/50 mb-5">Gestión para propietarios</p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="display display-xl !font-light max-w-4xl"
        >
          Sumá tu propiedad a nuestra colección de estadías.
        </motion.h1>
      </section>
      <Owners />
    </div>
  );
};
