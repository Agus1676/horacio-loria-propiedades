import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { Menu, X, ChevronRight } from 'lucide-react';
import { EASE, buildWaLink } from '../../lib/motion';
import { WhatsAppIcon } from './WhatsAppIcon';

const NAV = [
  { to: '/propiedades', label: 'Estadías' },
  { to: '/ventas', label: 'Ventas' },
  { to: '/tasaciones', label: 'Propietarios' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export const Header: React.FC = () => {
  const { config } = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogoClick = () => {
    setOpen(false);
    if (lenis) {
      lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  );

  const solid = scrolled || open || location.pathname !== '/';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          solid
            ? 'bg-[#0F1115]/95 backdrop-blur-md border-b border-white/10 py-3'
            : 'bg-gradient-to-b from-black/65 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link to="/" onClick={handleLogoClick} className="flex flex-col leading-none text-white group">
            {config?.logoUrl ? (
              <img src={config.logoUrl} alt={config.name} className="h-8 w-auto object-contain brightness-0 invert" />
            ) : (
              <>
                <span className="font-display font-semibold text-base sm:text-lg tracking-[0.08em] uppercase group-hover:text-[#C8B6A6] transition-colors">
                  {config?.name || 'HORACIO LORIA'}
                </span>
                <span className="text-[11px] font-medium text-[#C8B6A6] tracking-wide mt-0.5 flex items-center gap-1.5">
                  <span>{config?.subtitle || 'Alquileres Temporales'}</span>
                  <span className="text-white/30">·</span>
                  <span className="text-white/70">{config?.matricula || 'Matrícula N° 371 · Provincia de Buenos Aires'}</span>
                </span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`text-sm font-medium transition-colors duration-200 ${
                  location.pathname === n.to ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white text-[#0F1115] hover:bg-[#C8B6A6] text-[13px] font-semibold tracking-tight transition-colors duration-200 shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
              <span>{config?.whatsappNumber || '2262 61-4161'}</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="fixed inset-x-0 top-[57px] bottom-0 z-40 bg-[#0F1115] text-white px-5 py-6 flex flex-col justify-between md:hidden border-t border-white/10"
          >
            <nav className="flex flex-col divide-y divide-white/10">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className="flex items-center justify-between py-3.5 text-lg font-medium text-white/90 hover:text-white"
                >
                  <span>{n.label}</span>
                  <ChevronRight className="w-4 h-4 text-white/40" />
                </Link>
              ))}
            </nav>

            <div className="space-y-3 pt-4 border-t border-white/10">
              <p className="text-xs text-white/60">
                {config?.address || 'Calle 4 N° 3943, Necochea'} · {config?.hours || 'De 9:00 a 16:00 hs'}
              </p>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-lg bg-white hover:bg-neutral-100 text-[#0F1115] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
