# TecnoMega API - Redis

API REST para compra/venta de productos tecnológicos usando Redis como base NoSQL.

## Instalación

```bash
npm install
```

## Ejecutar Redis
Asegúrate de tener Redis corriendo en localhost:6379

## Iniciar API

```bash
npm start
```

## Endpoints

### 1. Carga Masiva
**POST** `/seed`
- Carga 10 registros por tabla desde tecnomega.json

### 2. Guardar Registro
**POST** `/:tabla`
- Body: JSON con campo `id` obligatorio
- Ejemplo: POST `/clientes`

### 3. Obtener Registro
**GET** `/:tabla/:id`
- Ejemplo: GET `/clientes/CLI001`

### 4. Listar Todos
**GET** `/:tabla`
- Ejemplo: GET `/productos`

## Tablas Disponibles
- clientes
- productos
- pedidos
- detalle_pedido

## Evidencias
Ver carpeta `evidencias/` para capturas de Thunder Client
