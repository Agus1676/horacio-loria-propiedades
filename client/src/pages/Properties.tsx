import React, { useEffect } from 'react';
import { useStays } from '../lib/stays';
import { Catalog } from '../components/home/Catalog';
import { useStay } from '../context/StayContext';

interface Props {
  fixedOperation?: 'VENTA' | 'TEMPORARIO';
}

export const Properties: React.FC<Props> = ({ fixedOperation }) => {
  const { stays, loading } = useStays();
  const { setStay } = useStay();

  useEffect(() => {
    if (fixedOperation === 'VENTA') {
      setStay({ collection: '', filter: 'ALL', zone: '', type: '' });
    }
  }, [fixedOperation]);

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
