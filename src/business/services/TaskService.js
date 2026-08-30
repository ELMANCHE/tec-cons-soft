import { TaskRepository } from '../../data/repositories/TaskRepository.js';
import { Task } from '../../models/Task.js';

export class TaskService {
  
  static async getAllTasks() {
    try {
      const tasks = await TaskRepository.getAllTasks();
      return tasks;
    } catch (error) {
      throw new Error('Could not retrieve tasks');
    }
  }

  static async getTaskById(id) {
    try {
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
      Task.validateTitle(title);

      const existingTasks = await TaskRepository.getAllTasks();
      const isDuplicate = existingTasks.some(
        task => task.title.toLowerCase() === title.toLowerCase()
      );

      if (isDuplicate) {
        throw new Error('A task with this title already exists');
      }

      const newTask = await TaskRepository.createTask(title, description);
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
      return deleted;
    } catch (error) {
      throw error;
    }
  }
}
