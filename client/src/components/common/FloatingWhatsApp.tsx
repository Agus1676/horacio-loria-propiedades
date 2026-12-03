import React from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWaLink } from '../../lib/motion';
import { WhatsAppIcon } from './WhatsAppIcon';

export const FloatingWhatsApp: React.FC = () => {
  const { config } = useSiteConfig();

  const waLink = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  );

  return (
    <aside aria-label="Contacto directo por WhatsApp" className="fixed right-5 bottom-5 z-40">
      <a
        href={waLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        title="Consultar por WhatsApp"
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-105"
      >
        <WhatsAppIcon className="w-7 h-7" />
      </a>
    </aside>
  );
};
