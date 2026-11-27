import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { MessageCircle } from 'lucide-react';

export const FloatingWhatsApp: React.FC = () => {
  const { config } = useSiteConfig();
  const location = useLocation();

  const isPropertyDetail = location.pathname.startsWith('/propiedades/') && location.pathname.split('/').length > 2;

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola, quiero hacer una consulta desde la web de Horacio Loria Propiedades.'
  )}`;

  return (
    <aside
      aria-label="Contacto por WhatsApp"
      className={`fixed right-6 z-40 flex items-center group focus:outline-none transition-all duration-300 ${
        isPropertyDetail ? 'bottom-20 sm:bottom-6' : 'bottom-6'
      }`}
    >
      {/* Tooltip elegante */}
      <span className="hidden sm:inline-block mr-3 px-3 py-1.5 bg-charcoal text-white text-[11px] uppercase tracking-[0.14em] font-medium shadow-elevated border border-stone-border/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
        Consultar por WhatsApp
      </span>
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
        className="w-12 h-12 sm:w-13 sm:h-13 bg-forest hover:bg-forest-dark text-white rounded-full flex items-center justify-center shadow-card hover:shadow-elevated transition-all duration-300 transform group-hover:scale-105 border border-forest-light/40"
      >
        <MessageCircle className="w-6 h-6" strokeWidth={1.5} />
      </a>
    </aside>
  );
};
