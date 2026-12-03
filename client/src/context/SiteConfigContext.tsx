import React, { createContext, useContext, useState, useEffect } from 'react';
import { SiteConfig } from '../types';
import { configApi } from '../services/api';
import { SEED_SITE_CONFIG } from '../services/seedData';

interface SiteConfigContextType {
  config: SiteConfig | null;
  loading: boolean;
  refreshConfig: () => Promise<void>;
  updateConfig: (data: Partial<SiteConfig>) => Promise<SiteConfig>;
}

const SiteConfigContext = createContext<SiteConfigContextType>({
  config: SEED_SITE_CONFIG,
  loading: false,
  refreshConfig: async () => {},
  updateConfig: async () => SEED_SITE_CONFIG,
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SiteConfig>(SEED_SITE_CONFIG);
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
