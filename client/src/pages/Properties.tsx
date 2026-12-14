import React from 'react';
import { useStays } from '../lib/stays';
import { Catalog } from '../components/home/Catalog';

interface Props {
  fixedOperation?: 'VENTA' | 'TEMPORARIO';
}

export const Properties: React.FC<Props> = ({ fixedOperation }) => {
  const { stays, loading } = useStays();
  return (
    <div className="bg-[#F8F8F6] pt-16 min-h-screen">
      <Catalog
        stays={stays}
        loading={loading}
        fixedOperation={fixedOperation}
        title={fixedOperation === 'VENTA' ? 'Propiedades y lotes en venta' : 'Catálogo de alojamientos'}
      />
    </div>
  );
};
