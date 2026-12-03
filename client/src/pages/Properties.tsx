import React from 'react';
import { useStays } from '../lib/stays';
import { Catalog } from '../components/home/Catalog';

export const Properties: React.FC = () => {
  const { stays, loading } = useStays();
  return (
    <div className="bg-[#F8F8F6] pt-16 min-h-screen">
      <Catalog stays={stays} loading={loading} title="Catálogo de alojamientos" />
    </div>
  );
};
