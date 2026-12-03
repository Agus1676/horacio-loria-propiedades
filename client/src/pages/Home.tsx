import React, { useEffect, useState } from 'react';
import { propertiesApi } from '../services/api';
import { useStays } from '../lib/stays';
import { Hero } from '../components/home/Hero';
import { Collections } from '../components/home/Collections';
import { Catalog } from '../components/home/Catalog';
import { Standard } from '../components/home/Standard';
import { Owners } from '../components/home/Owners';

export const Home: React.FC = () => {
  const { stays, loading } = useStays();
  const [zones, setZones] = useState<string[]>([]);

  useEffect(() => {
    propertiesApi.getZones().then((z) => setZones(z || [])).catch(console.error);
  }, []);

  return (
    <>
      <Hero zones={zones} />
      <Collections stays={stays} />
      <Catalog stays={stays} loading={loading} />
      <Standard />
      <Owners />
    </>
  );
};
