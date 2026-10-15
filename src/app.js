import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { TaskController } from './presentation/controllers/TaskController.js';
import { WebSocketController } from './presentation/controllers/WebSocketController.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { createServer } from 'http';
import './config/i18n.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Crear servidor HTTP para Socket.io
const httpServer = createServer(app);

// Obtener __dirname para módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ========================
// MIDDLEWARE
// ========================

// Middleware para CORS (permite peticiones desde el frontend)
app.use(cors());

// Middleware para parsear JSON
app.use(express.json());

// Middleware para parsear urlencoded
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (CSS, JS, HTML)
app.use(express.static(dirname(__dirname) + '/public'));

// ========================
// RUTAS
// ========================

/**
 * GET / - Renderiza la página principal
 * Capa: Presentación
 */
app.get('/', (req, res) => {
  res.sendFile('index.html', { root: dirname(__dirname) + '/public' });
});

/**
 * RUTAS DE API - CRUD de Tareas
 * Capa: Presentación (Controladores)
 */

// GET /api/tasks - Obtener todas las tareas
app.get('/api/tasks', TaskController.getAllTasks);

// GET /api/tasks/:id - Obtener una tarea por ID
app.get('/api/tasks/:id', TaskController.getTaskById);

// POST /api/tasks - Crear una nueva tarea
app.post('/api/tasks', TaskController.createTask);

// PUT /api/tasks/:id - Actualizar una tarea
app.put('/api/tasks/:id', TaskController.updateTask);

// PATCH /api/tasks/:id/toggle - Marcar como completada/no completada
app.patch('/api/tasks/:id/toggle', TaskController.toggleTaskCompletion);

// DELETE /api/tasks/:id - Eliminar una tarea
app.delete('/api/tasks/:id', TaskController.deleteTask);

// Rutas con estado

// GET /api/stats/visits - Obtener estadísticas de visitas (Stateful)
app.get('/api/stats/visits', TaskController.getVisitStats);

// POST /api/cache/clear - Limpiar caché (Stateful)
app.post('/api/cache/clear', TaskController.clearCache);

// Rutas sin estado

// GET /api/stats/tasks - Obtener estadísticas de tareas (Stateless)
app.get('/api/stats/tasks', TaskController.getTaskStats);

// GET /api/tasks/filter/:status - Filtrar tareas por estado (Stateless)
app.get('/api/tasks/filter/:status', TaskController.filterTasksByStatus);

// ========================
// MANEJO DE ERRORES
// ========================

/**
 * Middleware para rutas no encontradas
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

/**
 * Middleware para errores generales
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor'
  });
});

// ========================
// INICIAR SERVIDOR
// ========================

// Inicializar WebSocket
WebSocketController.initialize(httpServer);

httpServer.listen(PORT, () => {
  console.log(`\nServer running on port ${PORT}\nURL: http://localhost:${PORT}\n`);
});
