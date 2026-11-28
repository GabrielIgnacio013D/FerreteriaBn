import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as productoService from '../services/productoService';
import * as categoriaService from '../services/categoriaService';
import { mensajeApi } from '../utils/mensajeApi';

const ProductosContext = createContext(null);

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Vuelve a pedir el catálogo a la API (lectura pública, no necesita sesión).
  const recargar = useCallback(async () => {
    try {
      const [listaProductos, listaCategorias] = await Promise.all([
        productoService.listarProductos(),
        categoriaService.listarCategorias(),
      ]);
      setProductos(listaProductos);
      setCategorias(listaCategorias);
      setError('');
    } catch (err) {
      setError(mensajeApi(err, 'No se pudo cargar el catálogo.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Cada operación espera la respuesta de la API y luego refresca el catálogo.
  // Si la API rechaza (400, 403, 409), el error sube a la página, que muestra el mensaje.
  async function crear(dto) {
    await productoService.crearProducto(dto);
    await recargar();
  }

  async function actualizar(id, dto) {
    await productoService.actualizarProducto(id, dto);
    await recargar();
  }

  async function actualizarStock(id, stock) {
    await productoService.actualizarStock(id, stock);
    await recargar();
  }

  async function eliminar(id) {
    await productoService.eliminarProducto(id);
    await recargar();
  }

  async function crearCategoria(dto) {
    await categoriaService.crearCategoria(dto);
    await recargar();
  }

  async function actualizarCategoria(id, dto) {
    await categoriaService.actualizarCategoria(id, dto);
    await recargar();
  }

  async function eliminarCategoria(id) {
    await categoriaService.eliminarCategoria(id);
    await recargar();
  }

  return (
    <ProductosContext.Provider
      value={{
        productos,
        categorias,
        cargando,
        error,
        crear,
        actualizar,
        actualizarStock,
        eliminar,
        crearCategoria,
        actualizarCategoria,
        eliminarCategoria,
        recargar,
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos() {
  const contexto = useContext(ProductosContext);
  if (!contexto) {
    throw new Error('useProductos debe usarse dentro de un ProductosProvider');
  }
  return contexto;
}
