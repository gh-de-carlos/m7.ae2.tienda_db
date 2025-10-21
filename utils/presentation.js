const presentation = {
  message: 'API de Productos - Sistema de gestión de productos con Cursores PostgreSQL',
  server: {
    version: '1.0.0',
    description: 'CRUD completo + implementación avanzada de cursores PostgreSQL'
  },
  endpoints: {
    // === CRUD BÁSICO ===
    'CRUD BÁSICO': {
      'GET /productos': 'Obtener todos los productos',
      'GET /productos/:id': 'Obtener un producto por ID',
      'POST /productos': 'Crear un nuevo producto',
      'PUT /productos/:id': 'Actualizar un producto por ID',
      'DELETE /productos/:id': 'Eliminar un producto por ID',
    },
    // === CURSORES ===
    'CURSORES': {
      'GET /productos/cursor/paginated': {
        description: 'Paginación eficiente con cursores PostgreSQL',
        parameters: 'page (default: 1), limit (default: 5), categoria (opcional)',
      },
      'GET /productos/cursor/scrollable': {
        description: 'Navegación bidireccional con cursor scrollable',
        parameters: 'direction (forward|backward|first|last|absolute), count (default: 3), position (para absolute)',
      },
      'GET /productos/cursor/batch-process': {
        description: 'Procesamiento por lotes para grandes conjuntos de datos',
        parameters: 'batchSize (default: 2), minPrice (default: 0)',
      }
    },
  },
  cursores_pulentos: {
    'Paginación Eficiente': 'Sin limitaciones de OFFSET en datasets grandes',
    'Navegación Bidireccional': 'Forward, backward, first, last, absolute positioning',
    'Procesamiento por Lotes': 'Manejo de memoria optimizado para datasets masivos',
    'Filtros Dinámicos': 'Combinable con WHERE clauses para búsquedas específicas',
    'Transacciones Seguras': 'Consistencia garantizada durante navegación'
  },
  test_database: {
    total_productos: 29,
    categorias: ['Electronica', 'Hogar', 'Deportes', 'Libros', 'Ropa', 'Juguetes'],
    rango_precios: '$24.99 - $1,850.99'
  },
  quick_tests: [
    'curl http://localhost:3000/ | jq \'.\'',
    'curl http://localhost:3000/productos | jq \'length\'',
    'curl "http://localhost:3000/productos/cursor/paginated?page=1&limit=5" | jq \'.pagination\'',
    'curl "http://localhost:3000/productos/cursor/paginated"',
    'curl "http://localhost:3000/productos/cursor/paginated?page=2&limit=3"',
    'curl "http://localhost:3000/productos/cursor/paginated?categoria=Electrónica&limit=10"',
    'curl "http://localhost:3000/productos/cursor/scrollable?direction=first" | jq \'.data[0].nombre\'',
    'curl "http://localhost:3000/productos/cursor/scrollable"',
    'curl "http://localhost:3000/productos/cursor/scrollable?direction=first"',
    'curl "http://localhost:3000/productos/cursor/scrollable?direction=backward&count=2"',
    'curl "http://localhost:3000/productos/cursor/scrollable?direction=absolute&position=5"',
    'curl "http://localhost:3000/productos/cursor/batch-process"',
    'curl "http://localhost:3000/productos/cursor/batch-process?batchSize=5"',
    'curl "http://localhost:3000/productos/cursor/batch-process?minPrice=500&batchSize=3"'
  ]
}

export default presentation;