<template>
  <div class="detalle-container">
    <!-- Botón de regreso -->
    <button @click="$router.push('/productos')" class="btn-back">
      ← Volver al catálogo
    </button>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando producto...</p>
    </div>

    <!-- Error -->
    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <!-- Detalle del Producto -->
    <div v-if="!loading && producto" class="detalle-content">
      <!-- Header con badges -->
      <div class="detalle-header">
        <div>
          <h1>{{ producto.nombreProducto }}</h1>
          <div class="badges">
            <span class="badge" :class="{ 'badge-activo': producto.activo, 'badge-inactivo': !producto.activo }">
              {{ producto.activo ? 'Activo' : 'Inactivo' }}
            </span>
            <span v-if="producto.stock < 10" class="badge badge-warning">
              Stock Bajo
            </span>
          </div>
        </div>
        <div class="actions">
          <button @click="editarProducto" class="btn-edit"> Editar</button>
          <button @click="confirmarEliminar" class="btn-delete">Eliminar</button>
        </div>
      </div>

      <!-- Grid de información -->
      <div class="info-grid">
        <!-- Columna izquierda -->
        <div class="info-section">
          <h2>Información General</h2>
          
          <div class="info-item">
            <label>Descripción:</label>
            <p>{{ producto.descripcion || 'Sin descripción' }}</p>
          </div>

          <div class="info-item">
            <label>Marca:</label>
            <p class="value-highlight">{{ producto.marca?.nombreMarca || 'Sin marca' }}</p>
          </div>

          <div class="info-item">
            <label>Categoría:</label>
            <p class="value-highlight">{{ producto.categoria?.nombreCategoria || 'Sin categoría' }}</p>
          </div>

          <div class="info-item">
            <label>Estado:</label>
            <p :class="producto.activo ? 'text-success' : 'text-danger'">
              {{ producto.activo ? '✓ Activo' : '✗ Inactivo' }}
            </p>
          </div>
        </div>

        <!-- Columna derecha -->
        <div class="info-section">
          <h2>Precio y Stock</h2>
          
          <div class="precio-container">
            <label>Precio:</label>
            <div class="precio-valor">Q {{ formatPrecio(producto.precio) }}</div>
          </div>

          <div class="stock-container">
            <label>Stock Actual:</label>
            <div class="stock-valor" :class="{ 'stock-bajo': producto.stock < 10 }">
              {{ producto.stock }} unidades
            </div>
          </div>

          <!-- Gestión de stock -->
          <div class="stock-management">
            <h3>Gestionar Stock</h3>
            <div class="stock-actions">
              <input 
                type="number" 
                v-model.number="cantidadStock" 
                placeholder="Cantidad"
                min="1"
                class="stock-input"
              />
              <button @click="incrementarStock" class="btn-success">+ Agregar</button>
              <button @click="decrementarStock" class="btn-danger">- Reducir</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Información de fechas -->
      <div class="info-section fecha-section">
        <h2>Información de Registro</h2>
        <div class="fechas-grid">
          <div class="info-item">
            <label>Fecha de Registro:</label>
            <p>{{ formatFecha(producto.fechaRegistro) }}</p>
          </div>
          <div class="info-item">
            <label>Última Actualización:</label>
            <p>{{ formatFecha(producto.fechaActualizacion) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmación de eliminación -->
    <div v-if="mostrarModalEliminar" class="modal-overlay" @click="cerrarModal">
      <div class="modal-content" @click.stop>
        <h3>¿Eliminar Producto?</h3>
        <p>¿Estás seguro de que deseas eliminar "{{ producto.nombreProducto }}"?</p>
        <div class="modal-actions">
          <button @click="cerrarModal" class="btn-secondary">Cancelar</button>
          <button @click="eliminarProducto" class="btn-delete">Eliminar</button>
        </div>
      </div>
    </div>

    <!-- Toast de notificación -->
    <div v-if="toast.show" class="toast" :class="toast.type">
      {{ toast.message }}
    </div>
  </div>
</template>

<script>
import { ref, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { productoService } from '../services/api';

export default {
  name: 'ProductoDetalle',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const producto = ref(null);
    const loading = ref(false);
    const error = ref(null);
    const cantidadStock = ref(1);
    const mostrarModalEliminar = ref(false);

    const toast = reactive({
      show: false,
      message: '',
      type: 'success',
    });

    // Cargar producto
    const cargarProducto = async () => {
      loading.value = true;
      error.value = null;

      try {
        const res = await productoService.getById(route.params.id);
        producto.value = res.data;
      } catch (err) {
        error.value = 'Error al cargar el producto.';
        console.error('Error:', err);
      } finally {
        loading.value = false;
      }
    };

    // Formatear precio
    const formatPrecio = (precio) => {
      return parseFloat(precio).toFixed(2);
    };

    // Formatear fecha
    const formatFecha = (fecha) => {
      return new Date(fecha).toLocaleString('es-GT', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    // Incrementar stock
    const incrementarStock = async () => {
      if (cantidadStock.value <= 0) {
        mostrarToast('La cantidad debe ser mayor a 0', 'error');
        return;
      }

      try {
        await productoService.incrementStock(producto.value.idProducto, cantidadStock.value);
        mostrarToast('Stock incrementado exitosamente', 'success');
        cargarProducto();
        cantidadStock.value = 1;
      } catch (err) {
        mostrarToast('Error al incrementar stock', 'error');
        console.error('Error:', err);
      }
    };

    // Decrementar stock
    const decrementarStock = async () => {
      if (cantidadStock.value <= 0) {
        mostrarToast('La cantidad debe ser mayor a 0', 'error');
        return;
      }

      if (cantidadStock.value > producto.value.stock) {
        mostrarToast('Stock insuficiente', 'error');
        return;
      }

      try {
        await productoService.decrementStock(producto.value.idProducto, cantidadStock.value);
        mostrarToast('Stock decrementado exitosamente', 'success');
        cargarProducto();
        cantidadStock.value = 1;
      } catch (err) {
        mostrarToast('Error al decrementar stock', 'error');
        console.error('Error:', err);
      }
    };

    // Editar producto
    const editarProducto = () => {
      router.push(`/productos/${producto.value.idProducto}/editar`);
    };

    // Confirmar eliminación
    const confirmarEliminar = () => {
      mostrarModalEliminar.value = true;
    };

    // Cerrar modal
    const cerrarModal = () => {
      mostrarModalEliminar.value = false;
    };

    // Eliminar producto
    const eliminarProducto = async () => {
      try {
        await productoService.delete(producto.value.idProducto);
        mostrarToast('Producto eliminado exitosamente', 'success');
        setTimeout(() => {
          router.push('/productos');
        }, 1500);
      } catch (err) {
        mostrarToast('Error al eliminar producto', 'error');
        console.error('Error:', err);
      }
      cerrarModal();
    };

    // Mostrar toast
    const mostrarToast = (message, type = 'success') => {
      toast.show = true;
      toast.message = message;
      toast.type = type;
      setTimeout(() => {
        toast.show = false;
      }, 3000);
    };

    onMounted(() => {
      cargarProducto();
    });

    return {
      producto,
      loading,
      error,
      cantidadStock,
      mostrarModalEliminar,
      toast,
      formatPrecio,
      formatFecha,
      incrementarStock,
      decrementarStock,
      editarProducto,
      confirmarEliminar,
      cerrarModal,
      eliminarProducto,
    };
  },
};
</script>

<style scoped>
.detalle-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.btn-back {
  padding: 10px 20px;
  background: #666;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 20px;
  font-size: 1rem;
}

.btn-back:hover {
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

.detalle-content {
  background: white;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.detalle-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #eee;
}

.detalle-header h1 {
  font-size: 2rem;
  color: #333;
  margin-bottom: 10px;
}

.badges {
  display: flex;
  gap: 10px;
}

.badge {
  padding: 5px 15px;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
}

.badge-activo {
  background: #e8f5e9;
  color: #4CAF50;
}

.badge-inactivo {
  background: #ffebee;
  color: #f44336;
}

.badge-warning {
  background: #fff3e0;
  color: #ff9800;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-edit, .btn-delete {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s;
}

.btn-edit {
  background: #2196F3;
  color: white;
}

.btn-edit:hover {
  background: #1976D2;
}

.btn-delete {
  background: #f44336;
  color: white;
}

.btn-delete:hover {
  background: #d32f2f;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 30px;
}

.info-section {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.info-section h2 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ddd;
}

.info-item {
  margin-bottom: 15px;
}

.info-item label {
  display: block;
  font-weight: 500;
  color: #666;
  margin-bottom: 5px;
  font-size: 0.9rem;
}

.info-item p {
  color: #333;
  font-size: 1rem;
  margin: 0;
}

.value-highlight {
  font-size: 1.1rem !important;
  font-weight: 500;
}

.text-success {
  color: #4CAF50 !important;
}

.text-danger {
  color: #f44336 !important;
}

.precio-container {
  margin-bottom: 20px;
}

.precio-valor {
  font-size: 2.5rem;
  font-weight: bold;
  color: #4CAF50;
  margin-top: 10px;
}

.stock-container {
  margin-bottom: 30px;
}

.stock-valor {
  font-size: 1.8rem;
  font-weight: bold;
  color: #4CAF50;
  margin-top: 10px;
}

.stock-valor.stock-bajo {
  color: #ff9800;
}

.stock-management {
  background: white;
  padding: 15px;
  border-radius: 8px;
}

.stock-management h3 {
  font-size: 1rem;
  margin-bottom: 15px;
  color: #333;
}

.stock-actions {
  display: flex;
  gap: 10px;
}

.stock-input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.btn-success, .btn-danger, .btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  color: white;
  transition: all 0.3s;
}

.btn-success {
  background: #4CAF50;
}

.btn-success:hover {
  background: #45a049;
}

.btn-danger {
  background: #f44336;
}

.btn-danger:hover {
  background: #d32f2f;
}

.btn-secondary {
  background: #666;
}

.btn-secondary:hover {
  background: #555;
}

.fecha-section {
  grid-column: 1 / -1;
}

.fechas-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 8px;
  max-width: 400px;
  width: 90%;
}

.modal-content h3 {
  margin-bottom: 15px;
  color: #333;
}

.modal-content p {
  margin-bottom: 20px;
  color: #666;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 4px;
  color: white;
  font-weight: 500;
  z-index: 1001;
  animation: slideIn 0.3s ease-out;
}

.toast.success {
  background: #4CAF50;
}

.toast.error {
  background: #f44336;
}

@keyframes slideIn {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .detalle-header {
    flex-direction: column;
    gap: 15px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .fechas-grid {
    grid-template-columns: 1fr;
  }

  .stock-actions {
    flex-direction: column;
  }
}
</style>