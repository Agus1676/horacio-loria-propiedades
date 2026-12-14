import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { AuthProvider } from './context/AuthContext';

// Componentes Comunes
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { StayProvider } from './context/StayContext';
import { SmoothScroll } from './components/fx/SmoothScroll';

// Páginas Públicas
import { Home } from './pages/Home';
import { Properties } from './pages/Properties';
import { PropertyDetail } from './pages/PropertyDetail';
import { Valuation } from './pages/Valuation';
import { About } from './pages/About';
import { Contact } from './pages/Contact';

// Páginas Admin
import { Login } from './pages/admin/Login';
import { AdminLayout } from './pages/admin/AdminLayout';
import { Dashboard } from './pages/admin/Dashboard';
import { PropertyList } from './pages/admin/PropertyList';
import { PropertyForm } from './pages/admin/PropertyForm';
import { Inquiries } from './pages/admin/Inquiries';
import { SiteEditor } from './pages/admin/SiteEditor';
import { QuickImport } from './pages/admin/QuickImport';

// Layout del Sitio Público con Header, Footer y Botón Flotante
const PublicLayout: React.FC = () => {
  return (
    <StayProvider>
      <SmoothScroll>
        <div className="flex flex-col min-h-screen bg-obsidian">
          <Header />
          <main className="flex-grow">
            <Outlet />
          </main>
          <Footer />
          <FloatingWhatsApp />
        </div>
      </SmoothScroll>
    </StayProvider>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <SiteConfigProvider>
        <BrowserRouter>
          <Routes>
            {/* Rutas Públicas */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/propiedades" element={<Properties />} />
              <Route path="/ventas" element={<Properties fixedOperation="VENTA" />} />
              <Route path="/propiedades/:slug" element={<PropertyDetail />} />
              <Route path="/tasaciones" element={<Valuation />} />
              <Route path="/nosotros" element={<About />} />
              <Route path="/contacto" element={<Contact />} />
            </Route>

            {/* Login de Administración */}
            <Route path="/admin/login" element={<Login />} />

            {/* Rutas Protegidas del Panel Admin */}
            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="propiedades" element={<PropertyList />} />
                <Route path="propiedades/nueva" element={<PropertyForm />} />
                <Route path="propiedades/:id" element={<PropertyForm />} />
                <Route path="importar" element={<QuickImport />} />
                <Route path="consultas" element={<Inquiries />} />
                <Route path="configuracion" element={<SiteEditor />} />
              </Route>
            </Route>

            {/* Redirección 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteConfigProvider>
    </AuthProvider>
  );
};

export default App;
