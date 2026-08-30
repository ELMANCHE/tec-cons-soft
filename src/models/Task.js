/**
 * Modelo Task
 * Representa la estructura de una tarea
 */
export class Task {
  constructor(id, title, description, completed, createdAt) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.completed = completed || false;
    this.createdAt = createdAt || new Date();
  }

  /**
   * Valida que la tarea tenga datos requeridos
   */
  isValid() {
    return this.title && this.title.trim().length > 0;
  }

  /**
   * Valida el título de la tarea
   */
  static validateTitle(title) {
    if (!title || title.trim().length === 0) {
      throw new Error('El título de la tarea no puede estar vacío');
    }
    if (title.length > 255) {
      throw new Error('El título no puede exceder 255 caracteres');
    }
    return true;
  }
}
