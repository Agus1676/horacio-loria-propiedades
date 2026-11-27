/**
 * Servidor Unificado — HORACIO LORIA PROPIEDADES
 * Sirve toda la web, el panel de administración CMS, la base de datos y la API en un único puerto.
 */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Iniciar servidor express unificado
import('./server/dist/index.js')
  .then(() => {
    console.log('\n=============================================================');
    console.log('   HORACIO LORIA — PROPIEDADES (SERVIDOR UNIFICADO ACTIVO)   ');
    console.log('=============================================================');
    console.log(' Sitio Web Público:       http://localhost:5000');
    console.log(' Catálogo de Inmuebles:   http://localhost:5000/propiedades');
    console.log(' Panel Admin (CMS):       http://localhost:5000/admin');
    console.log(' Login Admin:             http://localhost:5000/admin/login');
    console.log(' API REST:                http://localhost:5000/api/properties');
    console.log('=============================================================\n');
  })
  .catch((err) => {
    console.error('Error al iniciar servidor:', err);
  });
