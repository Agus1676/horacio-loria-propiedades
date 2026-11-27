# HORACIO LORIA — Propiedades
> Plataforma web boutique y CMS integral para inmobiliaria de alto nivel en Necochea y Quequén, Costa Atlántica, Argentina.

---

## 🏛️ Datos Oficiales Precargados en Base de Datos (SiteConfig)
- **Nombre Comercial:** HORACIO LORIA
- **Subtítulo:** Propiedades
- **Dirección de Oficina:** Calle 4 N° 3943, Necochea, Provincia de Buenos Aires
- **Horarios de Atención:** De 9:00 a 16:00 hs
- **WhatsApp Oficial:** `2262 61-4161` (Enlace directo: `https://wa.me/5492262614161`)
- **Teléfono Fijo:** `(02262) 42-5588`
- **Email:** `contacto@horacioloriapropiedades.com.ar`
- **Matrícula Profesional:** T° III F° 142 Col. Martilleros y Corredores Públicos de Necochea

---

## 💎 Características Principales

1. **Diseño Editorial Arquitectónico (Anti-estética IA):**
   - Paleta de color sobria: fondo blanco hueso alabastro (`#F8F7F4`), superficies blancas puras, tipografía carbón profundo (`#141414`), grises piedra y acentos en bronce mate (`#8C7355`) y verde bosque (`#1B3B2B`).
   - Tipografía dual: serif clásica editorial (*Cormorant Garamond*) para titulares y sans-serif legible (*Plus Jakarta Sans*) para datos técnicos y precios.
   - 100% responsive (mobile-first real de 375px a 1440px+).

2. **Integración Total con WhatsApp (`2262 61-4161`):**
   - **Header y Footer:** Botón de contacto directo.
   - **Botón flotante discreto:** Siempre accesible en mobile y desktop con mensaje predeterminado.
   - **Ficha de Propiedad (`/propiedades/:slug`):** Botón "Consultar por WhatsApp" con mensaje dinámico que incluye título, código de referencia, valor y enlace exacto.
   - **Panel Admin (`/admin/consultas`):** Botón de respuesta en un clic a cada cliente con mensaje personalizado.

3. **Panel de Administración (CMS 100% Integral sin tocar código):**
   - **Dashboard:** Métricas en vivo (propiedades activas, venta vs. alquiler, consultas sin leer, tasaciones pendientes).
   - **Gestión de Propiedades:** CRUD completo, buscador, filtros por estado (*Disponible, Reservado, Vendido, Pausado*), switch "Destacada en Home", edición rápida de precio, ficha técnica completa y **Gestor de Galería Fotográfica** (subida local con Multer o URL, selección de portada y reordenamiento).
   - **Bandeja de Consultas & Tasaciones:** Seguimiento de leads con estados (*Nueva, Contactada, Archivada*) y respuesta por WhatsApp.
   - **Editor Total del Sitio (`/admin/configuracion`):** Edición completa de logo, nombre, foto de portada Hero, textos de Home, foto y métricas de Nosotros, dirección, horarios y WhatsApp.

---

## 🛠️ Stack Tecnológico

- **Frontend (`/client`):** React 18, Vite, TypeScript, Tailwind CSS, Lucide React, React Router DOM, Context API (`SiteConfigContext` y `AuthContext`).
- **Backend (`/server`):** Node.js, Express, TypeScript, Prisma ORM, SQLite (local con seed precargado y listo para migrar a PostgreSQL en producción), Multer, JWT y Bcrypt.
- **Despliegue:** Preparado para Vercel (`vercel.json` con rewrites SPA) y GitHub.

---

## 🚀 Puesta en Marcha Local

### 1. Clonar el repositorio
```bash
git clone https://github.com/Agus1676/horacio-loria-propiedades.git
cd horacio-loria-propiedades
```

### 2. Instalar dependencias
```bash
# En el directorio raíz
npm install

# O instalar individualmente
cd server && npm install
cd ../client && npm install
```

### 3. Inicializar y Sembrar la Base de Datos
```bash
cd server
npx prisma generate
npx prisma db push
npm run seed
```
> Esto precargará el usuario administrador, los datos reales de Horacio Loria y 8 propiedades realistas en Necochea y Quequén.

### 4. Iniciar ambos servicios en desarrollo
```bash
# Desde la raíz:
npm run dev

# O por separado:
# Terminal 1 (Backend en http://localhost:5000):
npm run dev:server

# Terminal 2 (Frontend en http://localhost:5173):
npm run dev:client
```

---

## 🔐 Credenciales del Panel de Administración
- **URL de acceso:** `/admin/login`
- **Email:** `admin@horacioloria.com.ar`
- **Contraseña:** `admin123`
