import express from 'express';
import dotenv from 'dotenv';
import productosRoutes from './routes/productos.js';
import presentation from './utils/presentation.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/productos', productosRoutes);

app.get('/', (req, res) => {
  res.json(presentation);
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo salió mal!' });
});

app.listen(PORT, () => {
  console.log(`Servidor con la paila puesta en http://localhost:${PORT}`);
});