import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWaLink } from '../../lib/motion';

const MagneticButton: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 18 });
  const sy = useSpring(y, { stiffness: 180, damping: 18 });

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x: sx, y: sy }}
      className="inline-flex items-center justify-center bg-ivory text-obsidian hover:bg-sand transition-colors duration-300 px-8 py-5 mono-label"
    >
      {children}
    </motion.a>
  );
};

export const Footer: React.FC = () => {
  const { config } = useSiteConfig();
  const year = new Date().getFullYear();
  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  );
  const mapQuery = encodeURIComponent(config?.address || 'Calle 4 3943, Necochea, Buenos Aires');

  return (
    <footer className="bg-obsidian text-ivory border-t border-white/12 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-20 sm:pt-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-16">
          <div className="lg:col-span-5">
            <p className="mono-label text-sand mb-5">Reservas directas</p>
            <h2 className="display display-lg max-w-md">Tu próxima estadía frente al Atlántico.</h2>
            <div className="mt-10">
              <MagneticButton href={wa}>Escribir por WhatsApp · {config?.whatsappNumber || '2262 61-4161'}</MagneticButton>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8">
            <div>
              <p className="mono-label text-ivory/40 mb-3">Oficina</p>
              <p className="text-sm text-ivory/80 leading-relaxed">
                {config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}
              </p>
            </div>
            <div>
              <p className="mono-label text-ivory/40 mb-3">Horarios</p>
              <p className="text-sm text-ivory/80">{config?.hours || 'De 9:00 a 16:00 hs'}</p>
            </div>
            <div>
              <p className="mono-label text-ivory/40 mb-3">Contacto</p>
              <p className="text-sm text-ivory/80">{config?.phone}</p>
              <p className="text-sm text-ivory/80 break-all">{config?.email}</p>
            </div>
            <div className="flex gap-6 mono-label">
              {config?.instagram && (
                <a href={config.instagram} target="_blank" rel="noopener noreferrer" className="text-ivory/60 hover:text-sand transition-colors">
                  Instagram
                </a>
              )}
              {config?.facebook && (
                <a href={config.facebook} target="_blank" rel="noopener noreferrer" className="text-ivory/60 hover:text-sand transition-colors">
                  Facebook
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="aspect-[4/3] w-full border border-white/12 overflow-hidden bg-graphite">
              <iframe
                title="Ubicación de la oficina"
                loading="lazy"
                className="w-full h-full grayscale contrast-[1.05] opacity-80"
                src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/12 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mono-label text-ivory/45">
          <p>© {year} {config?.name || 'HORACIO LORIA'} · Necochea, Argentina</p>
          <p>
            Sitio desarrollado por{' '}
            <a
              href="https://agustinpollan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sand hover:text-ivory transition-colors underline underline-offset-4"
            >
              Agustín Pollán
            </a>
          </p>
          <div className="flex gap-6">
            <Link to="/contacto" className="hover:text-ivory transition-colors">Contacto</Link>
            <Link to="/admin" className="hover:text-ivory transition-colors">Panel CMS</Link>
          </div>
        </div>
      </div>

      <div aria-hidden className="select-none pointer-events-none pt-6 pb-8 px-4">
        <p
          className="display font-light uppercase text-center text-ivory/90 whitespace-nowrap leading-[0.86]"
          style={{ fontSize: 'clamp(2.25rem, 10.6vw, 10.5rem)', letterSpacing: '-0.05em' }}
        >
          {config?.name || 'HORACIO LORIA'}
        </p>
      </div>
    </footer>
  );
};
