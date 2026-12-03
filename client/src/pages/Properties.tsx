import React from 'react';
import { useStays } from '../lib/stays';
import { Catalog } from '../components/home/Catalog';

export const Properties: React.FC = () => {
  const { stays, loading } = useStays();
  return (
    <div className="bg-white pt-16">
      <Catalog stays={stays} loading={loading} title="Todas las estadías" />
    </div>
  );
};
