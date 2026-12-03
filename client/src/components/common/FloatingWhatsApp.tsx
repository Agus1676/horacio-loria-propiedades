import React, { useEffect, useState } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { ArrowUpRight } from 'lucide-react';
import { buildWaLink } from '../../lib/motion';

export const FloatingWhatsApp: React.FC = () => {
  const { config } = useSiteConfig();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const nearBottom = y + window.innerHeight > document.documentElement.scrollHeight - 420;
      setVisible(y > 360 && !nearBottom);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waLink = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  );

  return (
    <aside
      aria-label="Contacto directo por WhatsApp"
      className={`fixed right-5 bottom-5 z-40 transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="inline-flex items-center gap-2.5 bg-obsidian text-ivory border border-white/20 hover:border-sand hover:text-sand px-4 py-3 mono-label transition-colors duration-300"
      >
        <span className="w-1.5 h-1.5 bg-sand inline-block" />
        <span className="hidden sm:inline">WhatsApp</span>
        <span className="sm:hidden">WA</span>
        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
      </a>
    </aside>
  );
};
