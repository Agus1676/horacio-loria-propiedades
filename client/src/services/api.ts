/// <reference types="vite/client" />
import axios from 'axios';
import { Property, SiteConfig, Inquiry, ValuationRequest, User, Pagination } from '../types';
import { SEED_PROPERTIES, SEED_SITE_CONFIG } from './seedData';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 5000,
});

// Interceptor para agregar token JWT en peticiones protegidas
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hl_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para rechazar respuestas HTML (ocurre en Vercel cuando /api/* cae en rewrite a index.html)
api.interceptors.response.use((response) => {
  const ct = String(response.headers?.['content-type'] || '');
  if (
    ct.includes('text/html') ||
    (typeof response.data === 'string' && response.data.trimStart().startsWith('<'))
  ) {
    return Promise.reject(new Error('API endpoint returned HTML fallback'));
  }
  return response;
});

// Helper de persistencia local para fallback offline/despliegue estático
const getLocalProperties = (): Property[] => {
  const saved = localStorage.getItem('hl_properties_cache_v6');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // fallback
    }
  }
  return SEED_PROPERTIES;
};

const saveLocalProperties = (props: Property[]) => {
  localStorage.setItem('hl_properties_cache_v6', JSON.stringify(props));
};

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    try {
      const res = await api.post('/auth/login', { email, password });
      return res.data;
    } catch (err) {
      // Fallback para admin de prueba en caso de demo sin backend conectado
      if (email.trim().toLowerCase() === 'admin@horacioloria.com.ar' && password === 'admin123') {
        const dummyUser: User = {
          id: 'admin-fallback-id',
          name: 'Horacio Loria',
          email: 'admin@horacioloria.com.ar',
          role: 'ADMIN',
        };
        const dummyToken = 'demo_jwt_token_horacio_loria_admin_access';
        return { token: dummyToken, user: dummyUser };
      }
      throw err;
    }
  },
  me: async (): Promise<{ user: User }> => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) {
      const savedToken = localStorage.getItem('hl_auth_token');
      if (savedToken) {
        return {
          user: {
            id: 'admin-fallback-id',
            name: 'Horacio Loria',
            email: 'admin@horacioloria.com.ar',
            role: 'ADMIN',
          },
        };
      }
      throw err;
    }
  },
};

// Properties API con fallback transparente
export const propertiesApi = {
  getAll: async (params?: Record<string, any>): Promise<{ properties: Property[]; pagination: Pagination }> => {
    try {
      const res = await api.get('/properties', { params });
      if (res.data?.properties) {
        saveLocalProperties(res.data.properties);
        return res.data;
      }
    } catch (err) {
      console.warn('API backend no disponible, usando datos precargados de Necochea.');
    }

    // Filtrado en memoria con SEED_PROPERTIES
    let list = getLocalProperties();

    if (params) {
      if (params.operation) {
        list = list.filter((p) => p.operation.toUpperCase() === params.operation.toUpperCase());
      }
      if (params.propertyType) {
        list = list.filter((p) => p.propertyType.toUpperCase() === params.propertyType.toUpperCase());
      }
      if (params.zone) {
        list = list.filter((p) => p.zone.toLowerCase().includes(params.zone.toLowerCase()));
      }
      if (params.featured === 'true') {
        list = list.filter((p) => p.featured === true);
      }
      if (params.minPrice) {
        list = list.filter((p) => (p.price || 0) >= parseFloat(params.minPrice));
      }
      if (params.maxPrice) {
        list = list.filter((p) => (p.price || 0) <= parseFloat(params.maxPrice));
      }
      if (params.bedrooms) {
        list = list.filter((p) => (p.bedrooms || 0) >= parseInt(params.bedrooms, 10));
      }
      if (params.status && params.status !== 'ALL') {
        list = list.filter((p) => p.status === params.status);
      }
      if (params.search) {
        const term = params.search.toLowerCase();
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(term) ||
            p.refCode.toLowerCase().includes(term) ||
            p.address.toLowerCase().includes(term) ||
            p.zone.toLowerCase().includes(term)
        );
      }
    }

    return {
      properties: list,
      pagination: {
        total: list.length,
        page: 1,
        limit: 100,
        totalPages: 1,
      },
    };
  },

  getZones: async (): Promise<string[]> => {
    try {
      const res = await api.get('/properties/zones');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    const props = getLocalProperties();
    const set = new Set(props.map((p) => p.zone));
    return Array.from(set).sort();
  },

  getBySlugOrId: async (slugOrId: string): Promise<Property> => {
    try {
      const res = await api.get(`/properties/${slugOrId}`);
      if (res.data && typeof res.data === 'object' && 'id' in res.data) return res.data;
    } catch {
      // fallback
    }
    const props = getLocalProperties();
    const decoded = decodeURIComponent(slugOrId).toLowerCase();
    const found = props.find(
      (p) =>
        p.slug.toLowerCase() === decoded ||
        p.id === slugOrId ||
        p.refCode.toLowerCase() === decoded
    );
    if (found) return found;
    throw new Error('Propiedad no encontrada');
  },

  create: async (data: Partial<Property> & { images?: any[] }): Promise<Property> => {
    try {
      const res = await api.post('/properties', data);
      return res.data;
    } catch (err) {
      // Fallback local
      const props = getLocalProperties();
      const newProp: Property = {
        id: `prop-${Date.now()}`,
        slug: (data.title || 'propiedad').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: data.title || '',
        description: data.description || '',
        operation: data.operation || 'VENTA',
        propertyType: data.propertyType || 'DEPARTAMENTO',
        price: data.price ?? null,
        currency: data.currency || 'USD',
        consultPrice: Boolean(data.consultPrice),
        expenses: data.expenses ?? null,
        address: data.address || '',
        zone: data.zone || 'Villa Balnearia',
        city: data.city || 'Necochea',
        state: data.state || 'Buenos Aires',
        latitude: null,
        longitude: null,
        totalSurface: data.totalSurface ?? null,
        coveredSurface: data.coveredSurface ?? null,
        rooms: data.rooms ?? null,
        bedrooms: data.bedrooms ?? null,
        bathrooms: data.bathrooms ?? null,
        garages: data.garages ?? null,
        age: data.age ?? null,
        disposition: data.disposition ?? null,
        floor: data.floor ?? null,
        status: data.status || 'DISPONIBLE',
        featured: Boolean(data.featured),
        refCode:
          data.refCode ||
          `HL-${
            props.reduce((max, p) => {
              const m = p.refCode?.match(/(\d+)/);
              return m ? Math.max(max, parseInt(m[1], 10)) : max;
            }, 99) + 1
          }`,
        amenities: typeof data.amenities === 'string' ? data.amenities : JSON.stringify(data.amenities || []),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        images: (data.images || []).map((img, i) => ({
          id: `img-${Date.now()}-${i}`,
          propertyId: `prop-${Date.now()}`,
          url: img.url,
          isMain: img.isMain || i === 0,
          order: i,
        })),
      };
      props.unshift(newProp);
      saveLocalProperties(props);
      return newProp;
    }
  },

  update: async (id: string, data: Partial<Property> & { images?: any[] }): Promise<Property> => {
    try {
      const res = await api.put(`/properties/${id}`, data);
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === id);
      if (idx !== -1) {
        props[idx] = { ...props[idx], ...data } as any;
        saveLocalProperties(props);
        return props[idx];
      }
      throw new Error('Propiedad no encontrada');
    }
  },

  patchStatus: async (id: string, status: string): Promise<Property> => {
    try {
      const res = await api.patch(`/properties/${id}/status`, { status });
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === id);
      if (idx !== -1) {
        props[idx].status = status as any;
        saveLocalProperties(props);
        return props[idx];
      }
      throw new Error('Propiedad no encontrada');
    }
  },

  patchFeatured: async (id: string, featured: boolean): Promise<Property> => {
    try {
      const res = await api.patch(`/properties/${id}/featured`, { featured });
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === id);
      if (idx !== -1) {
        props[idx].featured = featured;
        saveLocalProperties(props);
        return props[idx];
      }
      throw new Error('Propiedad no encontrada');
    }
  },

  patchPrice: async (id: string, price: number | null, currency?: string, consultPrice?: boolean): Promise<Property> => {
    try {
      const res = await api.patch(`/properties/${id}/price`, { price, currency, consultPrice });
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === id);
      if (idx !== -1) {
        props[idx].price = price;
        if (currency) props[idx].currency = currency as any;
        if (consultPrice !== undefined) props[idx].consultPrice = consultPrice;
        saveLocalProperties(props);
        return props[idx];
      }
      throw new Error('Propiedad no encontrada');
    }
  },

  delete: async (id: string): Promise<{ message: string }> => {
    try {
      const res = await api.delete(`/properties/${id}`);
      return res.data;
    } catch {
      const props = getLocalProperties().filter((p) => p.id !== id);
      saveLocalProperties(props);
      return { message: 'Eliminada localmente' };
    }
  },

  addBooking: async (
    propertyId: string,
    data: { startDate: string; endDate: string; guestName?: string; notes?: string }
  ) => {
    try {
      const res = await api.post(`/properties/${propertyId}/bookings`, data);
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === propertyId);
      const newBooking = {
        id: `bk-${Date.now()}`,
        propertyId,
        startDate: data.startDate,
        endDate: data.endDate,
        guestName: data.guestName || null,
        notes: data.notes || null,
        status: 'RESERVADO',
      };
      if (idx !== -1) {
        props[idx].bookings = [...(props[idx].bookings || []), newBooking];
        saveLocalProperties(props);
      }
      return newBooking;
    }
  },

  removeBooking: async (propertyId: string, bookingId: string) => {
    try {
      const res = await api.delete(`/properties/${propertyId}/bookings/${bookingId}`);
      return res.data;
    } catch {
      const props = getLocalProperties();
      const idx = props.findIndex((p) => p.id === propertyId);
      if (idx !== -1) {
        props[idx].bookings = (props[idx].bookings || []).filter((b) => b.id !== bookingId);
        saveLocalProperties(props);
      }
      return { message: 'Liberada' };
    }
  },
};

// Inquiries API
export const inquiriesApi = {
  create: async (data: { propertyId?: string | null; name: string; email?: string; phone: string; message: string }): Promise<Inquiry> => {
    try {
      const res = await api.post('/inquiries', data);
      return res.data;
    } catch {
      const savedInqs: Inquiry[] = JSON.parse(localStorage.getItem('hl_inquiries') || '[]');
      const newInq: Inquiry = {
        id: `inq-${Date.now()}`,
        propertyId: data.propertyId || null,
        name: data.name,
        email: data.email || '',
        phone: data.phone,
        message: data.message,
        status: 'NUEVA',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      savedInqs.unshift(newInq);
      localStorage.setItem('hl_inquiries', JSON.stringify(savedInqs));
      return newInq;
    }
  },

  getAll: async (status?: string): Promise<Inquiry[]> => {
    try {
      const res = await api.get('/inquiries', { params: { status } });
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const list: Inquiry[] = JSON.parse(localStorage.getItem('hl_inquiries') || '[]');
    if (list.length === 0) {
      return [
        {
          id: 'inq-seed-1',
          propertyId: 'hl-prop-1',
          property: {
            id: 'hl-prop-1',
            title: 'Exclusivo Semipiso con Vista Panorámica al Mar y Cochera',
            refCode: 'HL-101',
            slug: 'semipiso-frente-al-mar-villa-balnearia',
          },
          name: 'Martín Etchegoyen',
          email: 'martin.etchegoyen@gmail.com',
          phone: '2262 55-8912',
          message: 'Buenas tardes Horacio, me gustaría coordinar una visita para conocer el semipiso frente al mar este sábado por la tarde. ¿Sería posible?',
          status: 'NUEVA',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }
    return list;
  },

  updateStatus: async (id: string, status: string, notes?: string): Promise<Inquiry> => {
    try {
      const res = await api.patch(`/inquiries/${id}/status`, { status, notes });
      return res.data;
    } catch {
      const list: Inquiry[] = JSON.parse(localStorage.getItem('hl_inquiries') || '[]');
      const item = list.find((i) => i.id === id);
      if (item) {
        item.status = status as any;
        if (notes !== undefined) item.notes = notes;
        localStorage.setItem('hl_inquiries', JSON.stringify(list));
        return item;
      }
      throw new Error('Consulta no encontrada');
    }
  },

  delete: async (id: string): Promise<{ message: string }> => {
    try {
      const res = await api.delete(`/inquiries/${id}`);
      return res.data;
    } catch {
      const list: Inquiry[] = JSON.parse(localStorage.getItem('hl_inquiries') || '[]').filter(
        (i: any) => i.id !== id
      );
      localStorage.setItem('hl_inquiries', JSON.stringify(list));
      return { message: 'Eliminada' };
    }
  },
};

// Valuations API
export const valuationsApi = {
  create: async (data: Partial<ValuationRequest>): Promise<ValuationRequest> => {
    try {
      const res = await api.post('/valuations', data);
      return res.data;
    } catch {
      const savedVals: ValuationRequest[] = JSON.parse(localStorage.getItem('hl_valuations') || '[]');
      const newVal: ValuationRequest = {
        id: `val-${Date.now()}`,
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        propertyType: data.propertyType || 'DEPARTAMENTO',
        address: data.address || '',
        zone: data.zone || null,
        desiredOperation: data.desiredOperation || 'Venta',
        approxSurface: data.approxSurface || null,
        rooms: data.rooms || null,
        comments: data.comments || null,
        status: 'PENDIENTE',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      savedVals.unshift(newVal);
      localStorage.setItem('hl_valuations', JSON.stringify(savedVals));
      return newVal;
    }
  },

  getAll: async (status?: string): Promise<ValuationRequest[]> => {
    try {
      const res = await api.get('/valuations', { params: { status } });
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const list: ValuationRequest[] = JSON.parse(localStorage.getItem('hl_valuations') || '[]');
    if (list.length === 0) {
      return [
        {
          id: 'val-seed-1',
          name: 'Sofía Álvarez',
          email: 'sofia.alvarez.necochea@hotmail.com',
          phone: '2262 48-1120',
          propertyType: 'CASA',
          address: 'Calle 71 N° 1480 e/ 30 y 32',
          zone: 'Barrio Parque',
          desiredOperation: 'Venta',
          approxSurface: 240,
          rooms: 4,
          comments: 'Chalet con parque en excelente estado, queremos saber su valor actual de mercado.',
          status: 'PENDIENTE',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    }
    return list;
  },

  updateStatus: async (id: string, status: string, notes?: string): Promise<ValuationRequest> => {
    try {
      const res = await api.patch(`/valuations/${id}/status`, { status, notes });
      return res.data;
    } catch {
      const list: ValuationRequest[] = JSON.parse(localStorage.getItem('hl_valuations') || '[]');
      const item = list.find((i) => i.id === id);
      if (item) {
        item.status = status as any;
        if (notes !== undefined) item.notes = notes;
        localStorage.setItem('hl_valuations', JSON.stringify(list));
        return item;
      }
      throw new Error('Tasación no encontrada');
    }
  },

  delete: async (id: string): Promise<{ message: string }> => {
    try {
      const res = await api.delete(`/valuations/${id}`);
      return res.data;
    } catch {
      const list: ValuationRequest[] = JSON.parse(localStorage.getItem('hl_valuations') || '[]').filter(
        (i: any) => i.id !== id
      );
      localStorage.setItem('hl_valuations', JSON.stringify(list));
      return { message: 'Eliminada' };
    }
  },
};

// Site Config API
export const configApi = {
  get: async (): Promise<SiteConfig> => {
    try {
      const res = await api.get('/config');
      if (res.data && typeof res.data === 'object' && 'name' in res.data) return res.data;
    } catch {
      // fallback
    }
    const saved = localStorage.getItem('hl_site_config_v8');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return SEED_SITE_CONFIG;
  },

  update: async (data: Partial<SiteConfig>): Promise<SiteConfig> => {
    try {
      const res = await api.put('/config', data);
      if (res.data) {
        localStorage.setItem('hl_site_config_v8', JSON.stringify(res.data));
        return res.data;
      }
    } catch {
      // fallback
    }
    const current = await configApi.get();
    const updated = { ...current, ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem('hl_site_config_v8', JSON.stringify(updated));
    return updated;
  },
};

// Upload API
export const uploadApi = {
  single: async (file: File): Promise<{ url: string; filename: string }> => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/upload/single', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({ url: reader.result as string, filename: file.name });
        };
        reader.readAsDataURL(file);
      });
    }
  },

  multiple: async (files: File[]): Promise<{ files: { url: string; filename: string; order: number }[] }> => {
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('images', file));
      const res = await api.post('/upload/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch {
      const results = await Promise.all(
        files.map(
          (file, idx) =>
            new Promise<{ url: string; filename: string; order: number }>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                resolve({ url: reader.result as string, filename: file.name, order: idx });
              };
              reader.readAsDataURL(file);
            })
        )
      );
      return { files: results };
    }
  },
};

// Admin Stats API
export const adminApi = {
  getStats: async (): Promise<{
    totalProperties: number;
    availableProperties: number;
    propertiesVenta: number;
    propertiesAlquiler: number;
    newInquiriesCount: number;
    pendingValuationsCount: number;
    recentInquiries: Inquiry[];
    recentValuations: ValuationRequest[];
  }> => {
    try {
      const res = await api.get('/admin/stats');
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const props = getLocalProperties();
    const inqs = await inquiriesApi.getAll();
    const vals = await valuationsApi.getAll();
    return {
      totalProperties: props.length,
      availableProperties: props.filter((p) => p.status === 'DISPONIBLE').length,
      propertiesVenta: props.filter((p) => p.operation === 'VENTA' && p.status === 'DISPONIBLE').length,
      propertiesAlquiler: props.filter((p) => p.operation === 'ALQUILER' && p.status === 'DISPONIBLE').length,
      newInquiriesCount: inqs.filter((i) => i.status === 'NUEVA').length,
      pendingValuationsCount: vals.filter((v) => v.status === 'PENDIENTE').length,
      recentInquiries: inqs.slice(0, 5),
      recentValuations: vals.slice(0, 5),
    };
  },
};

export default api;
