import pool from '../../config/database.js';
import { Task } from '../../models/Task.js';

/**
 * TaskRepository - Capa de Datos
 * Responsabilidad: Acceso a la base de datos
 * Aquí van las consultas SQL y la persistencia de datos
 */
export class TaskRepository {
  
  /**
   * Obtiene todas las tareas de la base de datos
   */
  static async getAllTasks() {
    try {
      const result = await pool.query(
        'SELECT id, title, description, completed, created_at FROM tasks ORDER BY created_at DESC'
      );
      return result.rows;
    } catch (error) {
      console.error('Error al obtener tareas:', error);
      throw error;
    }
  }

  /**
   * Obtiene una tarea por su ID
   */
  static async getTaskById(id) {
    try {
      const result = await pool.query(
        'SELECT id, title, description, completed, created_at FROM tasks WHERE id = $1',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error al obtener tarea:', error);
      throw error;
    }
  }

  /**
   * Crea una nueva tarea en la base de datos
   */
  static async createTask(title, description = '') {
    try {
      const result = await pool.query(
        'INSERT INTO tasks (title, description, completed, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, title, description, completed, created_at',
        [title, description, false]
      );
      return result.rows[0];
    } catch (error) {
      console.error('Error al crear tarea:', error);
      throw error;
    }
  }

  /**
   * Actualiza una tarea existente
   */
  static async updateTask(id, title, description, completed) {
    try {
      const result = await pool.query(
        'UPDATE tasks SET title = $1, description = $2, completed = $3 WHERE id = $4 RETURNING id, title, description, completed, created_at',
        [title, description, completed, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error al actualizar tarea:', error);
      throw error;
    }
  }

  /**
   * Marca una tarea como completada
   */
  static async toggleTaskCompletion(id) {
    try {
      const result = await pool.query(
        'UPDATE tasks SET completed = NOT completed WHERE id = $1 RETURNING id, title, description, completed, created_at',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error al toglear completación:', error);
      throw error;
    }
  }

  /**
   * Elimina una tarea
   */
  static async deleteTask(id) {
    try {
      const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1 RETURNING id',
        [id]
      );
      return result.rows[0] ? true : false;
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      throw error;
    }
  }
}
