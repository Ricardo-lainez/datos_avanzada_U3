const express = require('express');
const redis = require('redis');
const responseTime = require('response-time');
const fs = require('fs').promises;

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(responseTime((req, res, time) => {
  console.log(`${req.method} ${req.url} - ${time.toFixed(2)}ms`);
}));

// Redis client
const client = redis.createClient({
  socket: { host: 'localhost', port: 6379 }
});

client.on('error', (err) => console.error('Redis Error:', err));
client.on('connect', () => console.log('✓ Conectado a Redis'));

// Conectar a Redis
client.connect();

// POST /seed - Carga masiva desde JSON
app.post('/seed', async (req, res) => {
  try {
    const data = JSON.parse(await fs.readFile('./data/tecnomega.json', 'utf-8'));
    let totalInserted = 0;

    for (const [tabla, registros] of Object.entries(data)) {
      // Limpiar índice anterior
      await client.del(`${tabla}:ids`);

      for (const registro of registros) {
        const key = `${tabla}:${registro.id}`;
        await client.set(key, JSON.stringify(registro));
        await client.sAdd(`${tabla}:ids`, registro.id);
        totalInserted++;
      }
    }

    res.json({
      mensaje: 'Carga masiva completada',
      registrosInsertados: totalInserted,
      tablas: Object.keys(data)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /:tabla - Guardar 1 registro
app.post('/:tabla', async (req, res) => {
  try {
    const { tabla } = req.params;
    const registro = req.body;

    if (!registro.id) {
      return res.status(400).json({ error: 'El campo id es requerido' });
    }

    const key = `${tabla}:${registro.id}`;
    await client.set(key, JSON.stringify(registro));
    await client.sAdd(`${tabla}:ids`, registro.id);

    res.json({ mensaje: 'Registro guardado', id: registro.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /:tabla/:id - Obtener 1 registro
app.get('/:tabla/:id', async (req, res) => {
  try {
    const { tabla, id } = req.params;
    const key = `${tabla}:${id}`;
    const data = await client.get(key);

    if (!data) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }

    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /:tabla - Listar todos los registros
app.get('/:tabla', async (req, res) => {
  try {
    const { tabla } = req.params;
    const ids = await client.sMembers(`${tabla}:ids`);

    if (!ids || ids.length === 0) {
      return res.json([]);
    }

    const registros = [];
    for (const id of ids) {
      const data = await client.get(`${tabla}:${id}`);
      if (data) registros.push(JSON.parse(data));
    }

    res.json(registros);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
