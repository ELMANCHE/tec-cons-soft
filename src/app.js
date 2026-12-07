import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { TaskController } from './presentation/controllers/TaskController.js';
import { AuthController } from './presentation/controllers/AuthController.js';
import { WebSocketController } from './presentation/controllers/WebSocketController.js';
import { authenticate } from './presentation/middleware/authMiddleware.js';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname } from 'path';
import { createServer } from 'http';
import './config/i18n.js';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 3000;

// Crear servidor HTTP para Socket.io
export const httpServer = createServer(app);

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

// ========================
// RUTAS DE AUTENTICACIÓN (JWT)
// Capa: Presentación (Controladores)
// ========================

// POST /api/auth/register - Registrar un nuevo usuario
app.post('/api/auth/register', AuthController.register);

// POST /api/auth/login - Iniciar sesión y obtener token JWT
app.post('/api/auth/login', AuthController.login);

// GET /api/auth/me - Obtener el usuario autenticado (requiere JWT)
app.get('/api/auth/me', authenticate, AuthController.me);

/**
 * RUTAS DE API - CRUD de Tareas (protegidas con JWT)
 * Capa: Presentación (Controladores)
 */

// GET /api/tasks - Obtener todas las tareas
app.get('/api/tasks', authenticate, TaskController.getAllTasks);

// GET /api/tasks/:id - Obtener una tarea por ID
app.get('/api/tasks/:id', authenticate, TaskController.getTaskById);

// POST /api/tasks - Crear una nueva tarea
app.post('/api/tasks', authenticate, TaskController.createTask);

// PUT /api/tasks/:id - Actualizar una tarea
app.put('/api/tasks/:id', authenticate, TaskController.updateTask);

// PATCH /api/tasks/:id/toggle - Marcar como completada/no completada
app.patch('/api/tasks/:id/toggle', authenticate, TaskController.toggleTaskCompletion);

// DELETE /api/tasks/:id - Eliminar una tarea
app.delete('/api/tasks/:id', authenticate, TaskController.deleteTask);

// Rutas con estado

// GET /api/stats/visits - Obtener estadísticas de visitas (Stateful)
app.get('/api/stats/visits', authenticate, TaskController.getVisitStats);

// POST /api/cache/clear - Limpiar caché (Stateful)
app.post('/api/cache/clear', authenticate, TaskController.clearCache);

// Rutas sin estado

// GET /api/stats/tasks - Obtener estadísticas de tareas (Stateless)
app.get('/api/stats/tasks', authenticate, TaskController.getTaskStats);

// GET /api/tasks/filter/:status - Filtrar tareas por estado (Stateless)
app.get('/api/tasks/filter/:status', authenticate, TaskController.filterTasksByStatus);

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

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  httpServer.listen(PORT, () => {
    console.log(`\nServer running on port ${PORT}\nURL: http://localhost:${PORT}\n`);
  });
}
