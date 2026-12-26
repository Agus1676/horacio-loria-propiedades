import React, { createContext, useContext, useState } from 'react';

export type StayFilter =
  | 'ALL'
  | 'TEMPORARIO'
  | 'VENTA'
  | 'UP_TO_4'
  | 'FAMILY_5'
  | 'PARKING'
  | 'PET'
  | 'SALE_CASA'
  | 'SALE_DEPTO'
  | 'SALE_MAR'
  | 'SALE_TERRENO'
  | 'SALE_CABANA';

interface StayState {
  checkIn: string;
  checkOut: string;
  guests: string;
  zone: string;
  type: string;
  filter: StayFilter;
  collection: string;
  setStay: (patch: Partial<Omit<StayState, 'setStay'>>) => void;
}

const StayContext = createContext<StayState | null>(null);

export const StayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<Omit<StayState, 'setStay'>>({
    checkIn: '',
    checkOut: '',
    guests: '2',
    zone: '',
    type: '',
    filter: 'ALL',
    collection: '',
  });
  const setStay = (patch: Partial<Omit<StayState, 'setStay'>>) => setState((s) => ({ ...s, ...patch }));
  return <StayContext.Provider value={{ ...state, setStay }}>{children}</StayContext.Provider>;
};

export const useStay = (): StayState => {
  const ctx = useContext(StayContext);
  if (!ctx) throw new Error('useStay debe usarse dentro de StayProvider');
  return ctx;
};
