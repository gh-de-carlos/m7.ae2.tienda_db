import express from 'express';
import pool from '../db/pool.js';

const router = express.Router();

// Obtener todos los productos
router.get('/', async (req, res) => {
   try {
       const result = await pool.query('SELECT * FROM productos');
       res.json(result.rows);
   } catch (error) {
       console.error('Error al obtener los productos:', error);
       res.status(500).json({ error: 'Error al obtener los productos' });
   }
});

router.get('/:id', async (req, res) => {
   const { id } = req.params;
   try {
       const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
       if (result.rows.length === 0) {
           return res.status(404).json({ error: 'Producto no encontrado' });
       }
       res.json(result.rows[0]);
   } catch (error) {
       console.error('Error al obtener el producto:', error);
       res.status(500).json({ error: 'Error al obtener el producto' });
   }
});

// Crear un nuevo producto
router.post('/', async (req, res) => {
   const { nombre, categoria, precio, stock } = req.body;
   try {
       const result = await pool.query(
           'INSERT INTO productos (nombre, categoria, precio, stock) VALUES ($1, $2, $3, $4) RETURNING *',
           [nombre, categoria, precio, stock]
       );
       res.status(201).json(result.rows[0]);
   } catch (error) {
       console.error('Error al crear el producto:', error);
       res.status(500).json({ error: 'Error al crear el producto' });
   }
});

// Actualizar un producto por ID
router.put('/:id', async (req, res) => {
   const { id } = req.params;
   const { nombre, categoria, precio, stock } = req.body;
   try {
       const result = await pool.query(
           'UPDATE productos SET nombre = $1, categoria = $2, precio = $3, stock = $4 WHERE id = $5 RETURNING *',
           [nombre, categoria, precio, stock, id]
       );
       if (result.rows.length === 0) {
           return res.status(404).json({ error: 'Producto no encontrado' });
       }
       res.json(result.rows[0]);
   } catch (error) {
       console.error('Error al actualizar el producto:', error);
       res.status(500).json({ error: 'Error al actualizar el producto' });
   }
});

// Eliminar un producto por ID
router.delete('/:id', async (req, res) => {
   const { id } = req.params;
   try {
       const result = await pool.query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);
       if (result.rows.length === 0) {
           return res.status(404).json({ error: 'Producto no encontrado' });
       }
       res.json({ message: 'Producto eliminado correctamente' });
   } catch (error) {
       console.error('Error al eliminar el producto:', error);
       res.status(500).json({ error: 'Error al eliminar el producto' });
   }
});

// Ruta que utiliza cursores para paginación eficiente
router.get('/cursor/paginated', async (req, res) => {
   const client = await pool.connect();
   const { page = 1, limit = 5, categoria } = req.query;
   const offset = (page - 1) * limit;
   
   try {
       await client.query('BEGIN');
       
       // Crear un cursor nombrado con filtro opcional por categoría
       const whereClause = categoria ? 'WHERE categoria = $1' : '';
       const params = categoria ? [categoria] : [];
       
       const cursorName = `productos_cursor_${Date.now()}`;
       await client.query(`
           DECLARE ${cursorName} CURSOR FOR 
           SELECT id, nombre, precio, categoria, stock 
           FROM productos 
           ${whereClause}
           ORDER BY id
       `, params);
       
       // Mover el cursor al offset deseado
       if (offset > 0) {
           await client.query(`MOVE ${offset} IN ${cursorName}`);
       }
       
       // Obtener los registros solicitados
       const result = await client.query(`FETCH ${limit} FROM ${cursorName}`);
       
       // Obtener el total de registros para metadatos de paginación
       const countQuery = categoria 
           ? 'SELECT COUNT(*) FROM productos WHERE categoria = $1'
           : 'SELECT COUNT(*) FROM productos';
       const countResult = await client.query(countQuery, params);
       const totalRecords = parseInt(countResult.rows[0].count);
       
       // Cerrar el cursor
       await client.query(`CLOSE ${cursorName}`);
       await client.query('COMMIT');
       
       const totalPages = Math.ceil(totalRecords / limit);
       
       res.json({
           data: result.rows,
           pagination: {
               currentPage: parseInt(page),
               totalPages,
               totalRecords,
               hasNextPage: page < totalPages,
               hasPreviousPage: page > 1,
               limit: parseInt(limit)
           }
       });
       
   } catch (error) {
       await client.query('ROLLBACK');
       console.error('Error en cursor de productos:', error);
       res.status(500).json({ error: 'Error al obtener productos con cursor' });
   } finally {
       client.release();
   }
});

// Ruta que demuestra cursor scrollable (navegación bidireccional)
router.get('/cursor/scrollable', async (req, res) => {
   const client = await pool.connect();
   const { direction = 'forward', count = 3 } = req.query;
   
   try {
       await client.query('BEGIN');
       
       // Crear un cursor scrollable
       const cursorName = `scrollable_cursor_${Date.now()}`;
       await client.query(`
           DECLARE ${cursorName} SCROLL CURSOR FOR 
           SELECT id, nombre, precio, categoria, stock,
                  ROW_NUMBER() OVER (ORDER BY precio DESC) as rank_precio
           FROM productos 
           ORDER BY precio DESC
       `);
       
       let fetchCommand;
       switch(direction.toLowerCase()) {
           case 'backward':
               fetchCommand = `FETCH BACKWARD ${count} FROM ${cursorName}`;
               break;
           case 'first':
               fetchCommand = `FETCH FIRST FROM ${cursorName}`;
               break;
           case 'last':
               fetchCommand = `FETCH LAST FROM ${cursorName}`;
               break;
           case 'absolute':
               const position = req.query.position || 1;
               fetchCommand = `FETCH ABSOLUTE ${position} FROM ${cursorName}`;
               break;
           default:
               fetchCommand = `FETCH ${count} FROM ${cursorName}`;
       }
       
       const result = await client.query(fetchCommand);
       
       // Obtener información de posición del cursor
       const positionResult = await client.query(`
           SELECT pg_cursor_pos('${cursorName}') as cursor_position
       `);
       
       await client.query(`CLOSE ${cursorName}`);
       await client.query('COMMIT');
       
       res.json({
           data: result.rows,
           cursor_info: {
               direction,
               count: result.rows.length,
               position: positionResult.rows[0]?.cursor_position || 'unknown'
           }
       });
       
   } catch (error) {
       await client.query('ROLLBACK');
       console.error('Error en cursor scrollable:', error);
       res.status(500).json({ error: 'Error al usar cursor scrollable' });
   } finally {
       client.release();
   }
});

// Ruta que demuestra procesamiento por lotes con cursor
router.get('/cursor/batch-process', async (req, res) => {
   const client = await pool.connect();
   const { batchSize = 2, minPrice = 0 } = req.query;
   
   try {
       await client.query('BEGIN');
       
       const cursorName = `batch_cursor_${Date.now()}`;
       await client.query(`
           DECLARE ${cursorName} CURSOR FOR 
           SELECT id, nombre, precio, stock,
                  CASE 
                      WHEN precio > 1000 THEN 'Premium'
                      WHEN precio > 500 THEN 'Medio'
                      ELSE 'Básico'
                  END as categoria_precio
           FROM productos 
           WHERE precio >= $1
           ORDER BY precio ASC
       `, [minPrice]);
       
       const batches = [];
       let batchNumber = 1;
       let hasMoreData = true;
       
       while (hasMoreData) {
           const result = await client.query(`FETCH ${batchSize} FROM ${cursorName}`);
           
           if (result.rows.length === 0) {
               hasMoreData = false;
           } else {
               // Simular procesamiento de lote
               const processedBatch = result.rows.map(product => ({
                   ...product,
                   processed_at: new Date().toISOString(),
                   batch_number: batchNumber,
                   stock_status: product.stock > 20 ? 'Alto' : 
                                product.stock > 10 ? 'Medio' : 'Bajo'
               }));
               
               batches.push({
                   batch_number: batchNumber,
                   items: processedBatch,
                   item_count: processedBatch.length
               });
               
               batchNumber++;
           }
       }
       
       await client.query(`CLOSE ${cursorName}`);
       await client.query('COMMIT');
       
       res.json({
           total_batches: batches.length,
           batch_size: parseInt(batchSize),
           batches: batches,
           summary: {
               total_items_processed: batches.reduce((sum, batch) => sum + batch.item_count, 0),
               min_price_filter: parseFloat(minPrice)
           }
       });
       
   } catch (error) {
       await client.query('ROLLBACK');
       console.error('Error en procesamiento por lotes:', error);
       res.status(500).json({ error: 'Error al procesar por lotes con cursor' });
   } finally {
       client.release();
   }
});

export default router;