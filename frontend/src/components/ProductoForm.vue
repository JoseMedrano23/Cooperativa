<template>
  <div class="form-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.push('/productos')" class="btn-back">
        ← Volver
      </button>
      <h1>{{ esEdicion ? 'Editar Producto' : 'Nuevo Producto' }}</h1>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>{{ esEdicion ? 'Cargando producto...' : 'Guardando...' }}</p>
    </div>

    <!-- Formulario -->
    <form v-if="!loading" @submit.prevent="guardarProducto" class="form-content">
      <!-- Información General -->
      <div class="form-section">
        <h2>Información General</h2>

        <div class="form-group">
          <label for="nombreProducto">Nombre del Producto *</label>
          <input
            type="text"
            id="nombreProducto"
            v-model="form.nombreProducto"
            placeholder="Ej: Samsung Galaxy S24"
            required
            maxlength="150"
            class="form-input"
          />
          <span class="input-hint">Máximo 150 caracteres</span>
        </div>

        <div class="form-group">
          <label for="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            v-model="form.descripcion"
            placeholder="Descripción detallada del producto"
            rows="4"
            class="form-input"
          ></textarea>
        </div>
      </div>

      <!-- Clasificación -->
      <div class="form-section">
        <h2>Clasificación</h2>

        <div class="form-row">
          <div class="form-group">
            <label for="idMarca">Marca *</label>
            <select
              id="idMarca"
              v-model="form.idMarca"
              required
              class="form-input"
            >
              <option value="">Selecciona una marca</option>
              <option
                v-for="marca in marcas"
                :key="marca.idMarca"
                :value="marca.idMarca"
              >
                {{ marca.nombreMarca }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="idCategoria">Categoría *</label>
            <select
              id="idCategoria"
              v-model="form.idCategoria"
              required
              class="form-input"
            >
              <option value="">Selecciona una categoría</option>
              <option
                v-for="categoria in categorias"
                :key="categoria.idCategoria"
                :value="categoria.idCategoria"
              >
                {{ categoria.nombreCategoria }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Precio y Stock -->
      <div class="form-section">
        <h2>Precio y Stock</h2>

        <div class="form-row">
          <div class="form-group">
            <label for="precio">Precio (Q) *</label>
            <input
              type="number"
              id="precio"
              v-model.number="form.precio"
              placeholder="0.00"
              step="0.01"
              min="0"
              required
              class="form-input"
            />
            <span class="input-hint">Precio en quetzales</span>
          </div>

          <div class="form-group">
            <label for="stock">Stock Inicial *</label>
            <input
              type="number"
              id="stock"
              v-model.number="form.stock"
              placeholder="0"
              min="0"
              required
              class="form-input"
            />
            <span class="input-hint">Cantidad en inventario</span>
          </div>
        </div>
      </div>

      <!-- Estado -->
      <div class="form-section">
        <h2>Estado</h2>

        <div class="form-group-checkbox">
          <input
            type="checkbox"
            id="activo"
            v-model="form.activo"
            class="form-checkbox"
          />
          <label for="activo">Producto activo</label>
        </div>
      </div>

      <!-- Mensajes de error -->
      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <!-- Botones de acción -->
      <div class="form-actions">
        <button type="button" @click="$router.push('/productos')" class="btn-cancel">
          Cancelar
        </button>
        <button type="submit" class="btn-submit" :disabled="guardando">
          {{ guardando ? 'Guardando...' : (esEdicion ? 'Actualizar' : 'Crear Producto') }}
        </button>
      </div>
    </form>

    <!-- Toast de notificación -->
    <div v-if="toast.show" class="toast" :class="toast.type">
      {{ toast.message }}
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { productoService, marcaService, categoriaService } from '../services/api';

export default {
  name: 'ProductoForm',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const loading = ref(false);
    const guardando = ref(false);
    const error = ref(null);
    const marcas = ref([]);
    const categorias = ref([]);

    const esEdicion = computed(() => !!route.params.id);

    const form = reactive({
      nombreProducto: '',
      descripcion: '',
      precio: 0,
      stock: 0,
      idMarca: '',
      idCategoria: '',
      activo: true,
    });

    const toast = reactive({
      show: false,
      message: '',
      type: 'success',
    });

    // Cargar datos iniciales
    const cargarDatos = async () => {
      loading.value = true;
      error.value = null;

      try {
        console.log('Cargando marcas y categorías...');
        
        // Cargar marcas activas
        const marcasRes = await marcaService.getActive();
        console.log('Marcas cargadas:', marcasRes.data);
        marcas.value = marcasRes.data;

        // Cargar categorías activas
        const categoriasRes = await categoriaService.getActive();
        console.log('Categorías cargadas:', categoriasRes.data);
        categorias.value = categoriasRes.data;

        // Si es edición, cargar el producto
        if (esEdicion.value) {
          console.log('Cargando producto para edición...');
          const productoRes = await productoService.getById(route.params.id);
          const producto = productoRes.data;
          console.log(' Producto cargado:', producto);

          form.nombreProducto = producto.nombreProducto;
          form.descripcion = producto.descripcion || '';
          form.precio = producto.precio;
          form.stock = producto.stock;
          form.idMarca = producto.idMarca;
          form.idCategoria = producto.idCategoria;
          form.activo = producto.activo;
        }
      } catch (err) {
        console.error('Error al cargar datos:', err);
        console.error('Detalles:', err.response?.data);
        error.value = `Error al cargar los datos: ${err.response?.data?.message || err.message}`;
      } finally {
        loading.value = false;
      }
    };

    // Guardar producto
    const guardarProducto = async () => {
      error.value = null;
      guardando.value = true;

      try {
        // Validaciones adicionales
        if (!form.nombreProducto.trim()) {
          throw new Error('El nombre del producto es obligatorio');
        }

        if (form.precio <= 0) {
          throw new Error('El precio debe ser mayor a 0');
        }

        if (form.stock < 0) {
          throw new Error('El stock no puede ser negativo');
        }

        if (!form.idMarca) {
          throw new Error('Debe seleccionar una marca');
        }

        if (!form.idCategoria) {
          throw new Error('Debe seleccionar una categoría');
        }

        // Preparar datos
        const datos = {
          nombreProducto: form.nombreProducto.trim(),
          descripcion: form.descripcion.trim() || null,
          precio: parseFloat(form.precio),
          stock: parseInt(form.stock),
          idMarca: parseInt(form.idMarca),
          idCategoria: parseInt(form.idCategoria),
          activo: form.activo,
        };

        // Crear o actualizar
        if (esEdicion.value) {
          await productoService.update(route.params.id, datos);
          mostrarToast('Producto actualizado exitosamente', 'success');
        } else {
          await productoService.create(datos);
          mostrarToast('Producto creado exitosamente', 'success');
        }

        // Redirigir después de 1.5 segundos
        setTimeout(() => {
          router.push('/productos');
        }, 1500);
      } catch (err) {
        error.value = err.response?.data?.message || err.message || 'Error al guardar el producto';
        mostrarToast('Error al guardar el producto', 'error');
        console.error('Error:', err);
      } finally {
        guardando.value = false;
      }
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
      cargarDatos();
    });

    return {
      loading,
      guardando,
      error,
      marcas,
      categorias,
      form,
      toast,
      esEdicion,
      guardarProducto,
    };
  },
};
</script>

<style scoped>
.form-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  margin-bottom: 30px;
}

.header h1 {
  font-size: 2rem;
  color: #333;
  margin-top: 15px;
}

.btn-back {
  padding: 10px 20px;
  background: #666;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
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

.form-content {
  background: white;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.form-section {
  margin-bottom: 30px;
  padding-bottom: 30px;
  border-bottom: 1px solid #eee;
}

.form-section:last-of-type {
  border-bottom: none;
}

.form-section h2 {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  font-size: 0.95rem;
}

.form-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-input::placeholder {
  color: #999;
}

textarea.form-input {
  resize: vertical;
  min-height: 100px;
}

.input-hint {
  display: block;
  margin-top: 5px;
  font-size: 0.85rem;
  color: #999;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group-checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-checkbox {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.form-group-checkbox label {
  margin: 0;
  cursor: pointer;
  font-weight: 500;
  color: #333;
}

.error-message {
  background: #f44336;
  color: white;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px solid #eee;
}

.btn-cancel, .btn-submit {
  padding: 12px 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s;
}

.btn-cancel {
  background: #666;
  color: white;
}

.btn-cancel:hover {
  background: #555;
}

.btn-submit {
  background: #4CAF50;
  color: white;
}

.btn-submit:hover:not(:disabled) {
  background: #45a049;
}

.btn-submit:disabled {
  background: #ccc;
  cursor: not-allowed;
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
  .form-row {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column;
  }

  .btn-cancel, .btn-submit {
    width: 100%;
  }
}
</style>