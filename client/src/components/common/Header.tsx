import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { EASE, buildWaLink } from '../../lib/motion';

const NAV = [
  { to: '/propiedades', label: 'Estadías' },
  { to: '/tasaciones', label: 'Propietarios' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export const Header: React.FC = () => {
  const { config } = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  );

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || open || location.pathname !== '/'
            ? 'bg-obsidian/90 backdrop-blur-xl border-b border-white/10 py-3'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 flex items-center justify-between">
          <Link to="/" className="flex flex-col leading-none text-ivory">
            {config?.logoUrl ? (
              <img src={config.logoUrl} alt={config.name} className="h-7 w-auto object-contain brightness-0 invert" />
            ) : (
              <>
                <span className="font-display font-medium text-[15px] sm:text-base tracking-[0.18em] uppercase">
                  {config?.name || 'HORACIO LORIA'}
                </span>
                <span className="mono-label text-[0.6rem] text-sand mt-1">
                  {config?.subtitle || 'Alquileres Temporales'}
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-9">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`mono-label transition-colors duration-300 ${
                  location.pathname === n.to ? 'text-sand' : 'text-ivory/70 hover:text-ivory'
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 border border-white/25 hover:border-sand hover:text-sand text-ivory px-4 py-2 mono-label transition-colors duration-300"
            >
              {config?.whatsappNumber || '2262 61-4161'}
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className="md:hidden p-2 text-ivory"
            >
              {open ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-40 bg-obsidian text-ivory pt-28 px-6 pb-8 flex flex-col justify-between md:hidden"
          >
            <nav className="flex flex-col">
              {NAV.map((n, i) => (
                <motion.div
                  key={n.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.07 }}
                >
                  <Link
                    to={n.to}
                    className="flex items-center justify-between py-5 border-b border-white/12 display text-4xl"
                  >
                    <span>{n.label}</span>
                    <ArrowUpRight className="w-6 h-6 text-sand" strokeWidth={1.5} />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="space-y-4">
              <p className="mono-label text-ivory/50">
                {config?.address || 'Calle 4 N° 3943, Necochea'} · {config?.hours || 'De 9:00 a 16:00 hs'}
              </p>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-ivory text-obsidian text-center py-4 mono-label"
              >
                Consultar disponibilidad
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
