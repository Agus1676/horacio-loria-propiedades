import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { MessageCircle, Menu, X, ArrowUpRight } from 'lucide-react';

export const Header: React.FC = () => {
  const { config } = useSiteConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  )}`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-subtle border-b border-stone-border/80 py-2.5'
            : 'bg-white/90 backdrop-blur-sm border-b border-stone-border/50 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo / Nombre Comercial Dinámico */}
            <Link to="/" className="flex items-center gap-3 group focus:outline-none">
              {config?.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt={config.name || 'Horacio Loria Alquileres Temporales'}
                  className="h-8 w-auto max-w-[170px] object-contain transition-transform group-hover:scale-[1.01]"
                />
              ) : (
                <div className="flex flex-col">
                  <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.14em] text-charcoal uppercase leading-none">
                    {config?.name || 'HORACIO LORIA'}
                  </span>
                  <span className="text-[9px] tracking-[0.24em] text-[#8C7355] uppercase font-semibold mt-0.5">
                    {config?.subtitle || 'Alquileres Temporales'}
                  </span>
                </div>
              )}
            </Link>

            {/* Navegación Desktop */}
            <nav className="hidden md:flex items-center gap-8">
              <Link
                to="/propiedades"
                className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors hover:text-bronze ${
                  location.pathname === '/propiedades' ? 'text-bronze font-semibold' : 'text-charcoal'
                }`}
              >
                Alojamientos
              </Link>
              <Link
                to="/tasaciones"
                className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors hover:text-bronze ${
                  location.pathname === '/tasaciones' ? 'text-bronze font-semibold' : 'text-charcoal'
                }`}
              >
                Propietarios
              </Link>
              <Link
                to="/nosotros"
                className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors hover:text-bronze ${
                  location.pathname === '/nosotros' ? 'text-bronze font-semibold' : 'text-charcoal'
                }`}
              >
                Nosotros
              </Link>
              <Link
                to="/contacto"
                className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors hover:text-bronze ${
                  location.pathname === '/contacto' ? 'text-bronze font-semibold' : 'text-charcoal'
                }`}
              >
                Contacto
              </Link>
            </nav>

            {/* WhatsApp Directo y Botón Mobile */}
            <div className="flex items-center gap-3">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 border border-[#8C7355]/40 hover:border-[#8C7355] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal hover:bg-[#8C7355] hover:text-white transition-all duration-300 group"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#8C7355] group-hover:text-white transition-colors" strokeWidth={1.5} />
                <span>{config?.whatsappNumber || '2262 61-4161'}</span>
              </a>

              {/* Botón Hamburguesa Mobile */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-charcoal hover:text-bronze focus:outline-none"
                aria-label="Abrir menú"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Menú Drawer Pantalla Completa Mobile */}
      <div
        className={`fixed inset-0 z-40 bg-alabaster transform transition-transform duration-300 ease-in-out md:hidden flex flex-col justify-between p-6 pt-24 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6">
          <span className="text-[11px] tracking-[0.24em] uppercase text-stone-secondary border-b border-stone-border pb-2">
            Navegación
          </span>
          <Link
            to="/propiedades"
            className="font-serif text-2xl text-charcoal hover:text-bronze flex items-center justify-between"
          >
            <span>Alojamientos</span>
            <ArrowUpRight className="w-5 h-5 text-stone-secondary" strokeWidth={1.5} />
          </Link>
          <Link
            to="/tasaciones"
            className="font-serif text-2xl text-charcoal hover:text-bronze flex items-center justify-between"
          >
            <span>Publicá tu Propiedad</span>
            <ArrowUpRight className="w-5 h-5 text-stone-secondary" strokeWidth={1.5} />
          </Link>
          <Link
            to="/nosotros"
            className="font-serif text-2xl text-charcoal hover:text-bronze flex items-center justify-between"
          >
            <span>Nosotros</span>
            <ArrowUpRight className="w-5 h-5 text-stone-secondary" strokeWidth={1.5} />
          </Link>
          <Link
            to="/contacto"
            className="font-serif text-2xl text-charcoal hover:text-bronze flex items-center justify-between"
          >
            <span>Contacto</span>
            <ArrowUpRight className="w-5 h-5 text-stone-secondary" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="border-t border-stone-border pt-6 flex flex-col gap-3">
          <div className="text-xs text-stone-secondary leading-relaxed">
            <p className="font-medium text-charcoal">{config?.address || 'Calle 4 N° 3943, Necochea'}</p>
            <p>Horarios: {config?.hours || 'De 9:00 a 16:00 hs'}</p>
          </div>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#8C7355] text-white text-center py-3 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#725C43] transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
            <span>Consultar Disponibilidad</span>
          </a>
        </div>
      </div>
    </>
  );
};
