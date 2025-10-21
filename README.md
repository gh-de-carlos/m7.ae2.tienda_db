# M7 AE2: Tienda

## Contexto

Desarrollar una aplicación que permita gestionar productos en una tienda. Los productos tendrán atributos como nombre, precio, categoría y stock. Utilizaremos el paquete pg de Node.js para realizar consultas sencillas, parametrizadas y asíncronas. Además, implementaremos medidas para evitar SQL Injection, validación de parámetros y uso de cursores.

## Instrucciones

### 1. Configura tu proyecto

* Crear una carpeta llamada gestion-productos.
* Inicializar con npm init -y.
* Instalar los siguientes paquetes: express, pg, dotenv

### 2. Configura tus credenciales

* En el archivo .env define las variables de entorno:

```bash
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tienda_db
```

### 3. Crea la tabla productos

```sql
CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  precio DECIMAL NOT NULL,
  categoria TEXT,
  stock INT
);
```

### 4. Crear el pool de conexiones

En `db/pool.js`, configura el pool de conexiones.

### 5. Implementar rutas para gestionar los productos

* Implementa las rutas para realizar consultas y operaciones sobre los productos. Aquí se cubren los siguientes aspectos:
  * Consultas sencillas con `.query()`.
  * Consultas parametrizadas para evitar SQL Injection.
  * Uso de `async/await` y callbacks.
  * Consultas para `SELECT`, `INSERT`, `UPDATE` y `DELETE`.


**NOTA**: El script tiene una pequeña adaptación para utilizar mi propio usuario. Descomenta/comenta las líneas indicadas en el archivo [`/db/script.sql`](./db/script.sql) para utilizar la creación por defecto bajo el usuario postgres.

**OTRA NOTA**: Me perdi un poco con esta clase así que después de investigar un rato simpemente implementé varios tipos de cursores.

### 6. Listado de endpoints para probar funcionalidad.

Aunque acá hay un listado exhaustivo de endpoints, la forma más simple de probarlos es navegar al endpoint raíz en tu browser: http://localhost:3000/ y este te dará un listado de endpoints para clickar y probar:

![captura](./screenshot.jpg\)

```bash
# Veamos si todo funciona ok.
curl -X GET "http://localhost:3000/"

# Obtener todos los productos
curl -X GET "http://localhost:3000/productos"

# Buscar un producto por id que sí existe (ID 1)
curl -X GET "http://localhost:3000/productos/1"

# Buscar un producto por id que no existe (retorna 404)
curl -X GET "http://localhost:3000/productos/999"

# Creamos un producto (si funciona).
curl -X POST "http://localhost:3000/productos" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Monitor gaming 27 pulgadas 4K",
    "categoria": "Electronica",
    "stock": 20,
    "precio": 599.99
  }'


# Update un producto (si funciona)
curl -X PUT "http://localhost:3000/productos/1" \
  -H "Content-Type: application/json" \
  -d '{
    "stock": 32
    "nombre": "Laptop gaming de alta gama actualizada",
    "precio": 1999.99,
    "categoria": "Electronica"
  }'

# Updatea un producto para probar el manejo de errores.
curl -X PUT "http://localhost:3000/productos/999" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Producto Inexistente",
    "precio": 100.00
  }'

# Delete un producto (si funca)
curl -X DELETE "http://localhost:3000/productos/30"

# Delete un producto que no existe (error 404)
curl -X DELETE "http://localhost:3000/productos/999"
```

Ahora, como no supe que cursores implementar hice todos los que aprendí:

```bash
# CURSORES PAGINADOS
# CADA PÁGINA TIENE 5 PRODUCTOS A NO SER QUE SE SETEE
# DE OTRA MANERA CON LIMIT

# Paginación simple - primera página
curl -X GET "http://localhost:3000/productos/cursor/paginated"

# Especifica una página y límite
curl -X GET "http://localhost:3000/productos/cursor/paginated?page=2&limit=3"

# Filtra por categoría.
curl -X GET "http://localhost:3000/productos/cursor/paginated?page=1&limit=5&categoria=Electronica"

# Otro más para probar.
curl -X GET "http://localhost:3000/productos/cursor/paginated?categoria=Hogar&limit=10"

# Testear una página que no existe.
curl -X GET "http://localhost:3000/productos/cursor/paginated?page=10&limit=5"

# CURSORES "SCROLLABLES"
# default
curl -X GET "http://localhost:3000/productos/cursor/scrollable"

# Obtiene el primer registro.
curl -X GET "http://localhost:3000/productos/cursor/scrollable?direction=first"

# Obtiene el último registro.
curl -X GET "http://localhost:3000/productos/cursor/scrollable?direction=last"

# Navegación atrás.
curl -X GET "http://localhost:3000/productos/cursor/scrollable?direction=backward&count=2"

# Posicionamiento absoluto.
curl -X GET "http://localhost:3000/productos/cursor/scrollable?direction=absolute&position=5"

# Conteo custom
curl -X GET "http://localhost:3000/productos/cursor/scrollable?direction=forward&count=4"

# CURSORES PARA PROCESAMIENTO POR LOTES
# Estos cursores están muy entretes porque permiten aplicar lógica a los resultados.
# Default
curl -X GET "http://localhost:3000/productos/cursor/batch-process"

# Tamaño del lote custom
curl -X GET "http://localhost:3000/productos/cursor/batch-process?batchSize=3"

# Filtra por precio minimo
curl -X GET "http://localhost:3000/productos/cursor/batch-process?minPrice=100"

# Custiones caras solamente. (más de USD$500)
curl -X GET "http://localhost:3000/productos/cursor/batch-process?minPrice=500&batchSize=2"

# Custiones más caras: (más de USD$1000)
curl -X GET "http://localhost:3000/productos/cursor/batch-process?minPrice=1000&batchSize=1"

# Pedazo de lote. No tengo tanto productos pero si
# quieres lo testeas agregando más.
curl -X GET "http://localhost:3000/productos/cursor/batch-process?batchSize=10&minPrice=50"

```

TESTEO DE ERRORES

```bash
# Invalid JSON format
curl -X POST "http://localhost:3000/productos" \
  -H "Content-Type: application/json" \
  -d '{"nombre": "Test", "precio": }'

# Missing required fields
curl -X POST "http://localhost:3000/productos" \
  -H "Content-Type: application/json" \
  -d '{
    "descripcion": "Solo descripción"
  }'

# Invalid price format
curl -X POST "http://localhost:3000/productos" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Test",
    "precio": "not_a_number"
  }'
```

TODO falta testear los cursores scrollables.