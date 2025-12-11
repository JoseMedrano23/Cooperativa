import axios from 'axios';

// Configuración base de Axios
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const marcaService = {
  // Obtener todas las marcas
  getAll: () => apiClient.get('/marca'),
  
  // Obtener solo marcas activas
  getActive: () => apiClient.get('/marca/activas'),
  
  // Obtener marca por ID
  getById: (id) => apiClient.get(`/marca/${id}`),
  
  // Crear nueva marca
  create: (data) => apiClient.post('/marca', data),
  
  // Actualizar marca
  update: (id, data) => apiClient.patch(`/marca/${id}`, data),
  
  // Desactivar marca
  delete: (id) => apiClient.delete(`/marca/${id}`),
  
  // Activar marca
  activate: (id) => apiClient.patch(`/marca/${id}/activar`),
};

// ============================================
// SERVICIOS DE CATEGORÍA
// ============================================
export const categoriaService = {
  // Obtener todas las categorías
  getAll: () => apiClient.get('/categoria'),
  
  // Obtener solo categorías activas
  getActive: () => apiClient.get('/categoria/activas'),
  
  // Obtener categoría por ID
  getById: (id) => apiClient.get(`/categoria/${id}`),
  
  // Crear nueva categoría
  create: (data) => apiClient.post('/categoria', data),
  
  // Actualizar categoría
  update: (id, data) => apiClient.patch(`/categoria/${id}`, data),
  
  // Desactivar categoría
  delete: (id) => apiClient.delete(`/categoria/${id}`),
  
  // Activar categoría
  activate: (id) => apiClient.patch(`/categoria/${id}/activar`),
};

// ============================================
// SERVICIOS DE PRODUCTO
// ============================================
export const productoService = {
  // Obtener todos los productos
  getAll: () => apiClient.get('/producto'),
  
  // Obtener solo productos activos
  getActive: () => apiClient.get('/producto/activos'),
  
  // Obtener producto por ID
  getById: (id) => apiClient.get(`/producto/${id}`),
  
  // Obtener productos por marca
  getByMarca: (idMarca) => apiClient.get(`/producto/marca/${idMarca}`),
  
  // Obtener productos por categoría
  getByCategoria: (idCategoria) => apiClient.get(`/producto/categoria/${idCategoria}`),
  
  // Obtener productos con stock bajo
  getLowStock: (limite = 10) => apiClient.get(`/producto/stock-bajo?limite=${limite}`),
  
  // Crear nuevo producto
  create: (data) => apiClient.post('/producto', data),
  
  // Actualizar producto
  update: (id, data) => apiClient.patch(`/producto/${id}`, data),
  
  // Actualizar stock
  updateStock: (id, cantidad) => apiClient.patch(`/producto/${id}/stock`, { cantidad }),
  
  // Incrementar stock
  incrementStock: (id, cantidad) => apiClient.patch(`/producto/${id}/stock/incrementar`, { cantidad }),
  
  // Decrementar stock
  decrementStock: (id, cantidad) => apiClient.patch(`/producto/${id}/stock/decrementar`, { cantidad }),
  
  // Desactivar producto
  delete: (id) => apiClient.delete(`/producto/${id}`),
  
  // Activar producto
  activate: (id) => apiClient.patch(`/producto/${id}/activar`),
};

export default apiClient;