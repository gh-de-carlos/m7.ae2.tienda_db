-- Opción 1: Crea la db bajo el usuario postgres.
-- CREATE DATABASE libros_db;

-- Opción 2: Creo la db bajo mi propio usuario dedicado.
CREATE DATABASE tienda_db WITH OWNER = bootcamp_user;

-- Debes comentar si creas la bd bajo el usuario postgres.
SET ROLE bootcamp_user;

\c tienda_db;

CREATE TABLE productos (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre TEXT NOT NULL,
  precio DECIMAL NOT NULL,
  categoria TEXT,
  stock INT
);

INSERT INTO productos (nombre, precio, categoria, stock)
VALUES
-- Electrónica
('Laptop Gaming', 1850.99, 'Electronica', 8),
('Smartphone Pro', 1200.00, 'Electronica', 15),
('Tablet 10"', 450.50, 'Electronica', 22),
('Smart TV 55"', 899.99, 'Electronica', 12),
('Auriculares Bluetooth', 149.99, 'Electronica', 35),
('Teclado Mecánico', 89.95, 'Electronica', 18),
('Mouse Gaming', 65.00, 'Electronica', 28),
('Webcam HD', 75.50, 'Electronica', 20),

-- Hogar
('Cafetera Express', 299.99, 'Hogar', 14),
('Aspiradora Robot', 450.00, 'Hogar', 9),
('Microondas Digital', 180.75, 'Hogar', 16),
('Licuadora Premium', 120.00, 'Hogar', 25),
('Plancha de Vapor', 55.99, 'Hogar', 30),
('Ventilador de Torre', 89.50, 'Hogar', 12),

-- Deportes
('Bicicleta Montaña', 750.00, 'Deportes', 6),
('Caminadora Eléctrica', 1299.99, 'Deportes', 4),
('Pesas Ajustables', 199.99, 'Deportes', 10),
('Pelota de Fútbol', 25.99, 'Deportes', 45),
('Raqueta de Tenis', 120.50, 'Deportes', 8),

-- Libros
('Programación en JavaScript', 45.99, 'Libros', 50),
('Manual de PostgreSQL', 38.50, 'Libros', 30),
('Diseño de Bases de Datos', 52.75, 'Libros', 25),

-- Ropa
('Camiseta Deportiva', 29.99, 'Ropa', 60),
('Jeans Premium', 79.90, 'Ropa', 40),
('Chaqueta de Cuero', 199.99, 'Ropa', 15),
('Zapatillas Running', 89.99, 'Ropa', 32),

-- Juguetes
('LEGO Set Arquitectura', 159.99, 'Juguetes', 18),
('Drone con Cámara', 299.50, 'Juguetes', 7),
('Puzzle 1000 Piezas', 24.99, 'Juguetes', 35);
