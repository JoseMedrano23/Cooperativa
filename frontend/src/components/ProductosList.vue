<template>
  <div class="productos-container">
    <!-- Header -->
    <div class="header">
      <h1>Catálogo de Productos</h1>
      <button @click="$router.push('/productos/nuevo')" class="btn-primary">
        + Nuevo Producto
      </button>
    </div>

    <!-- Filtros -->
    <div class="filtros">
      <div class="filtro-item">
        <label>Filtrar por Marca:</label>
        <select v-model="filtroMarca" @change="aplicarFiltros">
          <option value="">Todas las marcas</option>
          <option v-for="marca in marcas" :key="marca.idMarca" :value="marca.idMarca">
            {{ marca.nombreMarca }}
          </option>
        </select>
      </div>

      <div class="filtro-item">
        <label>Filtrar por Categoría:</label>
        <select v-model="filtroCategoria" @change="aplicarFiltros">
          <option value="">Todas las categorías</option>
          <option v-for="categoria in categorias" :key="categoria.idCategoria" :value="categoria.idCategoria">
            {{ categoria.nombreCategoria }}
          </option>
        </select>
      </div>

      <div class="filtro-item">
        <label>Stock Bajo:</label>
        <input 
          type="checkbox" 
          v-model="mostrarStockBajo" 
          @change="aplicarFiltros"
        />
      </div>

      <button @click="limpiarFiltros" class="btn-secondary">Limpiar Filtros</button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando productos...</p>
    </div>

    <!-- Error -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Grid de Productos -->
    <div v-if="!loading && productos.length > 0" class="productos-grid">
      <div 
        v-for="producto in productos" 
        :key="producto.idProducto" 
        class="producto-card"
        @click="verDetalle(producto.idProducto)"
      >
        <div class="producto-badge" :class="{ 'stock-bajo': producto.stock < 10 }">
          {{ producto.activo ? 'Activo' : 'Inactivo' }}
        </div>
        
        <div class="producto-info">
          <h3>{{ producto.nombreProducto }}</h3>
          <p class="descripcion">{{ producto.descripcion || 'Sin descripción' }}</p>
          
          <div class="producto-details">
            <span class="marca">{{ producto.marca.nombreMarca }}</span>
            <span class="categoria"> {{ producto.categoria.nombreCategoria }}</span>
          </div>

          <div class="producto-footer">
            <div class="precio">Q {{ formatPrecio(producto.precio) }}</div>
            <div class="stock" :class="{ 'stock-bajo': producto.stock < 10 }">
              Stock: {{ producto.stock }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sin resultados -->
    <div v-if="!loading && productos.length === 0" class="sin-resultados">
      <p>No se encontraron productos</p>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { productoService, marcaService, categoriaService } from '../services/api';

export default {
  name: 'ProductosList',
  setup() {
    const router = useRouter();
    const productos = ref([]);
    const marcas = ref([]);
    const categorias = ref([]);
    const loading = ref(false);
    const error = ref(null);
    
    const filtroMarca = ref('');
    const filtroCategoria = ref('');
    const mostrarStockBajo = ref(false);

    // Cargar datos iniciales
    const cargarDatos = async () => {
      loading.value = true;
      error.value = null;

      try {
        console.log('🔄 Cargando datos desde el backend...');
        
        // Cargar productos activos
        const productosRes = await productoService.getActive();
        console.log('✅ Productos cargados:', productosRes.data);
        productos.value = productosRes.data;

        // Cargar marcas activas
        const marcasRes = await marcaService.getActive();
        console.log('✅ Marcas cargadas:', marcasRes.data);
        marcas.value = marcasRes.data;

        // Cargar categorías activas
        const categoriasRes = await categoriaService.getActive();
        console.log('✅ Categorías cargadas:', categoriasRes.data);
        categorias.value = categoriasRes.data;

      } catch (err) {
        console.error('❌ Error al cargar datos:', err);
        console.error('❌ Detalles del error:', err.response?.data);
        error.value = `Error al cargar los datos: ${err.response?.data?.message || err.message}`;
      } finally {
        loading.value = false;
      }
    };

    // Aplicar filtros
    const aplicarFiltros = async () => {
      loading.value = true;
      error.value = null;

      try {
        let productosData;

        if (mostrarStockBajo.value) {
          const res = await productoService.getLowStock(10);
          productosData = res.data;
        } else if (filtroMarca.value) {
          const res = await productoService.getByMarca(filtroMarca.value);
          productosData = res.data;
        } else if (filtroCategoria.value) {
          const res = await productoService.getByCategoria(filtroCategoria.value);
          productosData = res.data;
        } else {
          const res = await productoService.getActive();
          productosData = res.data;
        }

        productos.value = productosData;
      } catch (err) {
        error.value = 'Error al aplicar filtros.';
        console.error('Error:', err);
      } finally {
        loading.value = false;
      }
    };

    // Limpiar filtros
    const limpiarFiltros = () => {
      filtroMarca.value = '';
      filtroCategoria.value = '';
      mostrarStockBajo.value = false;
      cargarDatos();
    };

    // Ver detalle del producto
    const verDetalle = (id) => {
      router.push(`/productos/${id}`);
    };

    // Formatear precio
    const formatPrecio = (precio) => {
      return parseFloat(precio).toFixed(2);
    };

    onMounted(() => {
      cargarDatos();
    });

    return {
      productos,
      marcas,
      categorias,
      loading,
      error,
      filtroMarca,
      filtroCategoria,
      mostrarStockBajo,
      aplicarFiltros,
      limpiarFiltros,
      verDetalle,
      formatPrecio,
    };
  },
};
</script>

<style scoped>
.productos-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2rem;
  color: #333;
}

.filtros {
  display: flex;
  gap: 15px;
  align-items: flex-end;
  margin-bottom: 30px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  flex-wrap: wrap;
}

.filtro-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filtro-item label {
  font-weight: 500;
  font-size: 0.9rem;
  color: #666;
}

.filtro-item select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.95rem;
  min-width: 200px;
}

.filtro-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.btn-primary, .btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.btn-primary {
  background: #4CAF50;
  color: white;
}

.btn-primary:hover {
  background: #45a049;
}

.btn-secondary {
  background: #666;
  color: white;
}

.btn-secondary:hover {
  background: #555;
}

.loading {
  text-align: center;
  padding: 50px;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4CAF50;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  background: #f44336;
  color: white;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.productos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.producto-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.producto-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.producto-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #4CAF50;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.producto-badge.stock-bajo {
  background: #ff9800;
}

.producto-info h3 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 10px;
}

.descripcion {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 15px;
  min-height: 40px;
}

.producto-details {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.marca, .categoria {
  background: #e0e0e0;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 0.85rem;
}

.producto-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.precio {
  font-size: 1.5rem;
  font-weight: bold;
  color: #4CAF50;
}

.stock {
  padding: 5px 10px;
  background: #e8f5e9;
  color: #4CAF50;
  border-radius: 4px;
  font-weight: 500;
}

.stock.stock-bajo {
  background: #fff3e0;
  color: #ff9800;
}

.sin-resultados {
  text-align: center;
  padding: 50px;
  color: #999;
  font-size: 1.2rem;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }

  .filtros {
    flex-direction: column;
    align-items: stretch;
  }

  .filtro-item select {
    min-width: 100%;
  }

  .productos-grid {
    grid-template-columns: 1fr;
  }
}
</style>