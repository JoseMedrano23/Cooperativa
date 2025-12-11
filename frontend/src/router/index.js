import { createRouter, createWebHistory } from 'vue-router';
import ProductosList from '../components/ProductosList.vue';
import ProductoDetalle from '../components/ProductoDetalle.vue';
import ProductoForm from '../components/ProductoForm.vue';

const routes = [
  {
    path: '/',
    redirect: '/productos',
  },
  {
    path: '/productos',
    name: 'ProductosList',
    component: ProductosList,
    meta: {
      title: 'Catálogo de Productos',
    },
  },
  {
    path: '/productos/nuevo',
    name: 'ProductoNuevo',
    component: ProductoForm,
    meta: {
      title: 'Nuevo Producto',
    },
  },
  {
    path: '/productos/:id',
    name: 'ProductoDetalle',
    component: ProductoDetalle,
    meta: {
      title: 'Detalle del Producto',
    },
  },
  {
    path: '/productos/:id/editar',
    name: 'ProductoEditar',
    component: ProductoForm,
    meta: {
      title: 'Editar Producto',
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Actualizar título de la página
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'Cooperativa App';
  next();
});

export default router;