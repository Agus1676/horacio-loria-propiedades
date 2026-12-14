import React from 'react';
import { Link } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { MapPin, Clock, Phone, Mail, Instagram, Facebook, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWaLink } from '../../lib/motion';
import { WhatsAppIcon } from './WhatsAppIcon';

export const Footer: React.FC = () => {
  const { config } = useSiteConfig();
  const lenis = useLenis();
  const year = new Date().getFullYear();

  const handleLogoClick = () => {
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
  const mapQuery = encodeURIComponent(config?.address || 'Calle 4 3943, Necochea, Buenos Aires');

  return (
    <footer className="bg-[#0F1115] text-neutral-200 py-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Columna 1: Marca + matrícula + botón WhatsApp */}
          <div className="space-y-3.5">
            <Link to="/" onClick={handleLogoClick} className="inline-flex flex-col leading-none text-white group">
              {config?.logoUrl ? (
                <img src={config.logoUrl} alt={config.name} className="h-8 w-auto object-contain brightness-0 invert" />
              ) : (
                <>
                  <span className="font-display font-semibold text-lg tracking-[0.08em] uppercase group-hover:text-[#C8B6A6] transition-colors">
                    {config?.name || 'HORACIO LORIA'}
                  </span>
                  <span className="text-xs text-[#C8B6A6] font-medium mt-1">
                    {config?.subtitle || 'Alquileres Temporales'}
                  </span>
                </>
              )}
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Alquileres temporales verificados en Necochea y Quequén. Reserva directa y atención personalizada durante toda tu estadía.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/[0.05] border border-white/10 text-xs font-medium text-neutral-200">
              <ShieldCheck className="w-4 h-4 text-[#C8B6A6] shrink-0" />
              <span>{config?.matricula || 'Matrícula N° 371 · Provincia de Buenos Aires'}</span>
            </div>
            <div className="pt-0.5">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 h-10 px-4 rounded-lg bg-white hover:bg-neutral-100 text-[#0F1115] text-sm font-semibold transition-colors shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
                <span>WhatsApp {config?.whatsappNumber || '2262 61-4161'}</span>
              </a>
            </div>
          </div>

          {/* Columna 2: Oficina, horarios, contacto y redes */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Oficina & Contacto</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8B6A6] shrink-0 mt-0.5" />
                <span>{config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C8B6A6] shrink-0" />
                <span>{config?.hours || 'De 9:00 a 16:00 hs'}</span>
              </li>
              {config?.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C8B6A6] shrink-0" />
                  <span>{config.phone}</span>
                </li>
              )}
              {config?.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C8B6A6] shrink-0" />
                  <span className="truncate">{config.email}</span>
                </li>
              )}
            </ul>
            <div className="flex items-center gap-2.5 pt-1">
              {config?.instagram && (
                <a
                  href={config.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {config?.facebook && (
                <a
                  href={config.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              <div className="flex items-center gap-3 ml-2 text-xs text-neutral-400">
                <Link to="/propiedades" className="hover:text-white transition-colors">Estadías</Link>
                <span>·</span>
                <Link to="/ventas" className="hover:text-white transition-colors">Ventas</Link>
                <span>·</span>
                <Link to="/tasaciones" className="hover:text-white transition-colors">Propietarios</Link>
                <span>·</span>
                <Link to="/nosotros" className="hover:text-white transition-colors">Nosotros</Link>
              </div>
            </div>
          </div>

          {/* Columna 3: Mapa compacto */}
          <div className="w-full h-44 rounded-lg overflow-hidden border border-white/10 bg-neutral-900">
            <iframe
              title="Ubicación de la oficina en Necochea"
              loading="lazy"
              className="w-full h-full grayscale contrast-[1.05] opacity-90"
              src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
            />
          </div>
        </div>

        {/* Línea inferior compacta */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>© {year} {config?.name || 'Horacio Loria'} · {config?.matricula || 'Matrícula N° 371 · Provincia de Buenos Aires'}</p>
          <p>
            Sitio desarrollado por{' '}
            <a
              href="https://agustinpollan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C8B6A6] hover:text-white underline underline-offset-2 font-medium transition-colors"
            >
              Agustín Pollán
            </a>
          </p>
          <div className="flex items-center gap-4">
            <Link to="/contacto" className="hover:text-neutral-300 transition-colors">Contacto</Link>
            <Link to="/admin" className="hover:text-neutral-300 transition-colors">Panel CMS</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
