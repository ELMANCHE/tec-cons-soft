import { TaskRepository } from '../../data/repositories/TaskRepository.js';
import { Task } from '../../models/Task.js';
import { WebSocketController } from '../../presentation/controllers/WebSocketController.js';

// Estado global - contador de visitas
let visitCounter = {
  getAll: 0,
  getById: 0,
  create: 0,
  update: 0,
  delete: 0,
  stats: 0,
  filter: 0
};

// Caché en memoria
let taskCache = {
  data: null,
  timestamp: null,
  ttl: 30000
};

export class TaskService {
  
  static async getAllTasks() {
    try {
      visitCounter.getAll++;
      
      // Revisar caché
      const now = Date.now();
      if (taskCache.data && taskCache.timestamp && (now - taskCache.timestamp) < taskCache.ttl) {
        return taskCache.data;
      }
      
      const tasks = await TaskRepository.getAllTasks();
      
      // Guardar en caché
      taskCache.data = tasks;
      taskCache.timestamp = now;
      
      return tasks;
    } catch (error) {
      throw new Error('Could not retrieve tasks');
    }
  }

  static async getTaskById(id) {
    try {
      visitCounter.getById++;
      if (!id || id <= 0) {
        throw new Error('Invalid task ID');
      }
      const task = await TaskRepository.getTaskById(id);
      if (!task) {
        throw new Error('Task not found');
      }
      return task;
    } catch (error) {
      throw error;
    }
  }

  static async createTask(title, description = '') {
    try {
      visitCounter.create++;
      
      Task.validateTitle(title);

      const existingTasks = await TaskRepository.getAllTasks();
      const isDuplicate = existingTasks.some(
        task => task.title.toLowerCase() === title.toLowerCase()
      );

      if (isDuplicate) {
        throw new Error('A task with this title already exists');
      }

      const newTask = await TaskRepository.createTask(title, description);

      // Limpiar caché
      taskCache.data = null;
      taskCache.timestamp = null;

      // Emitir evento WebSocket
      WebSocketController.emitTaskCreated(newTask);

      return newTask;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Actualiza una tarea existente con validaciones
   */
  static async updateTask(id, title, description, completed) {
    try {
      visitCounter.update++;
      
      // Validación: ID válido
      if (!id || id <= 0) {
        throw new Error('ID de tarea inválido');
      }

      // Validación de negocio: título no puede estar vacío
      Task.validateTitle(title);

      // Validación: booleano para completado
      if (typeof completed !== 'boolean') {
        throw new Error('El estado de completación debe ser verdadero o falso');
      }

      // Verificar que la tarea exista
      const task = await TaskRepository.getTaskById(id);
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      // Actualizar la tarea
      const updatedTask = await TaskRepository.updateTask(id, title, description, completed);

      // Limpiar caché
      taskCache.data = null;
      taskCache.timestamp = null;

      // Emitir evento WebSocket
      WebSocketController.emitTaskUpdated(updatedTask);

      return updatedTask;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Marca una tarea como completada/no completada
   */
  static async toggleTaskCompletion(id) {
    try {
      visitCounter.update++;
      
      if (!id || id <= 0) {
        throw new Error('ID de tarea inválido');
      }

      // Verificar que la tarea exista
      const task = await TaskRepository.getTaskById(id);
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      // Toglear la completación
      const updatedTask = await TaskRepository.toggleTaskCompletion(id);

      // Limpiar caché
      taskCache.data = null;
      taskCache.timestamp = null;

      // Emitir evento WebSocket
      WebSocketController.emitTaskToggled(updatedTask);

      return updatedTask;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Elimina una tarea
   */
  static async deleteTask(id) {
    try {
      visitCounter.delete++;
      
      if (!id || id <= 0) {
        throw new Error('ID de tarea inválido');
      }

      // Verificar que la tarea exista
      const task = await TaskRepository.getTaskById(id);
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      // Eliminar la tarea
      const deleted = await TaskRepository.deleteTask(id);

      // Limpiar caché
      taskCache.data = null;
      taskCache.timestamp = null;

      // Emitir evento WebSocket
      if (deleted) {
        WebSocketController.emitTaskDeleted(id);
      }

      return deleted;
    } catch (error) {
      throw error;
    }
  }

  // Funciones con estado
  static getVisitStats() {
    return {
      success: true,
      data: {
        ...visitCounter,
        total: Object.values(visitCounter).reduce((a, b) => a + b, 0)
      },
      message: 'Visit statistics retrieved'
    };
  }

  // Limpia el caché
  static clearCache() {
    taskCache.data = null;
    taskCache.timestamp = null;
    return {
      success: true,
      message: 'Cache cleared successfully'
    };
  }

  // Funciones sin estado
  static async getTaskStats() {
    try {
      visitCounter.stats++;
      
      const tasks = await TaskRepository.getAllTasks();
      
      const total = tasks.length;
      const completed = tasks.filter(t => t.completed).length;
      const pending = total - completed;
      const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;
      
      return {
        success: true,
        data: {
          total,
          completed,
          pending,
          completionRate: parseFloat(completionRate)
        },
        message: 'Task statistics retrieved'
      };
    } catch (error) {
      throw new Error('Could not retrieve task statistics');
    }
  }

  // Filtra tareas por estado
  static async filterTasksByStatus(status) {
    try {
      visitCounter.filter++;
      
      const tasks = await TaskRepository.getAllTasks();
      
      let filteredTasks;
      if (status === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
      } else if (status === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
      } else {
        filteredTasks = tasks;
      }
      
      return {
        success: true,
        data: filteredTasks,
        message: `Tasks filtered by status: ${status}`
      };
    } catch (error) {
      throw new Error('Could not filter tasks');
    }
  }
}
