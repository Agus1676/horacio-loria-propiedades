import React, { createContext, useContext, useState, useEffect } from 'react';
import { SiteConfig } from '../types';
import { configApi } from '../services/api';

interface SiteConfigContextType {
  config: SiteConfig | null;
  loading: boolean;
  refreshConfig: () => Promise<void>;
  updateConfig: (data: Partial<SiteConfig>) => Promise<SiteConfig>;
}

const defaultConfig: SiteConfig = {
  id: 'default',
  name: 'HORACIO LORIA',
  subtitle: 'Propiedades',
  logoUrl: null,
  heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
  heroTitle: 'Bienes Raíces de Distinción en Necochea y Costa Atlántica',
  heroSubtitle: 'Asesoramiento inmobiliario con visión arquitectónica, transparencia y dedicación absoluta.',
  aboutPhoto: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80',
  aboutTitle: 'Trayectoria, Rigor Profesional y Compromiso',
  aboutText: 'Con más de 25 años de vocación continua en el desarrollo urbano y el patrimonio inmobiliario de Necochea y Quequén, Horacio Loria Propiedades brinda un servicio exclusivo para la compra, venta, alquiler y tasación de residencias de categoría, departamentos frente al mar y fracciones de inversión estratégica.',
  aboutMetrics: JSON.stringify([
    { label: 'Años de Trayectoria', value: '+25' },
    { label: 'Propiedades Gestionadas', value: '+1.400' },
    { label: 'Clientes Satisfechos', value: '99%' },
    { label: 'Zonas de Cobertura', value: 'Necochea & Quequén' },
  ]),
  valuationCtaTitle: '¿Desea conocer el valor real de su inmueble?',
  valuationCtaText: 'Realizamos tasaciones profesionales fundamentadas en el mercado actual, garantizando confidencialidad y el mejor posicionamiento para su propiedad.',
  matricula: 'T° III F° 142 Col. Martilleros Necochea',
  whatsappNumber: '2262 61-4161',
  whatsappLinkNumber: '5492262614161',
  phone: '(02262) 42-5588',
  email: 'contacto@horacioloriapropiedades.com.ar',
  address: 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires',
  hours: 'De 9:00 a 16:00 hs',
  instagram: 'https://instagram.com/horacioloriapropiedades',
  facebook: 'https://facebook.com/horacioloriapropiedades',
  googleMapsUrl: 'https://maps.google.com/?q=Calle+4+3943+Necochea',
  updatedAt: new Date().toISOString(),
};

const SiteConfigContext = createContext<SiteConfigContextType>({
  config: defaultConfig,
  loading: false,
  refreshConfig: async () => {},
  updateConfig: async () => defaultConfig,
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SiteConfig>(defaultConfig);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshConfig = async () => {
    try {
      const data = await configApi.get();
      if (data) {
        setConfig(data);
      }
    } catch (err) {
      console.warn('No se pudo cargar la configuración remota, usando valores iniciales:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (newData: Partial<SiteConfig>): Promise<SiteConfig> => {
    const updated = await configApi.update(newData);
    setConfig(updated);
    return updated;
  };

  useEffect(() => {
    refreshConfig();
  }, []);

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig, updateConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);
