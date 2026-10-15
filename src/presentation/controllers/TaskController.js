import { TaskService } from '../../business/services/TaskService.js';
import i18next from '../../config/i18n.js';

export class TaskController {
  
  static async getAllTasks(req, res) {
    try {
      const tasks = await TaskService.getAllTasks();
      res.status(200).json({
        success: true,
        data: tasks,
        message: i18next.t('taskUpdated')
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: i18next.t('errorLoading')
      });
    }
  }

  static async getTaskById(req, res) {
    try {
      const { id } = req.params;
      const task = await TaskService.getTaskById(id);
      res.status(200).json({
        success: true,
        data: task,
        message: i18next.t('taskUpdated')
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message,
        message: i18next.t('errorLoading')
      });
    }
  }

  static async createTask(req, res) {
    try {
      const { title, description } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: i18next.t('titleRequired'),
          message: i18next.t('titleRequired')
        });
      }

      const newTask = await TaskService.createTask(title, description || '');
      res.status(201).json({
        success: true,
        data: newTask,
        message: i18next.t('taskCreated')
      });
    } catch (error) {
      const statusCode = error.message.includes('already exists') ? 409 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: i18next.t('errorCreating')
      });
    }
  }

  static async updateTask(req, res) {
    try {
      const { id } = req.params;
      const { title, description, completed } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: i18next.t('titleRequired'),
          message: i18next.t('titleRequired')
        });
      }

      const updatedTask = await TaskService.updateTask(
        id,
        title,
        description || '',
        completed !== undefined ? completed : false
      );

      res.status(200).json({
        success: true,
        data: updatedTask,
        message: i18next.t('taskUpdated')
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: i18next.t('errorUpdating')
      });
    }
  }

  static async toggleTaskCompletion(req, res) {
    try {
      const { id } = req.params;
      const updatedTask = await TaskService.toggleTaskCompletion(id);
      res.status(200).json({
        success: true,
        data: updatedTask,
        message: i18next.t('taskUpdated')
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: i18next.t('errorUpdating')
      });
    }
  }

  static async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const deleted = await TaskService.deleteTask(id);
      
      if (deleted) {
        res.status(200).json({
          success: true,
          message: i18next.t('taskDeleted')
        });
      } else {
        res.status(404).json({
          success: false,
          message: i18next.t('errorLoading')
        });
      }
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: i18next.t('errorDeleting')
      });
    }
  }

  // Endpoints con estado
  static getVisitStats(req, res) {
    try {
      const stats = TaskService.getVisitStats();
      res.status(200).json(stats);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error retrieving visit statistics'
      });
    }
  }

  // GET /api/stats/visits
  static clearCache(req, res) {
    try {
      const result = TaskService.clearCache();
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error clearing cache'
      });
    }
  }

  // POST /api/cache/clear
  static async getTaskStats(req, res) {
    try {
      const stats = await TaskService.getTaskStats();
      res.status(200).json(stats);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error retrieving task statistics'
      });
    }
  }

  // GET /api/tasks/filter/:status
  static async filterTasksByStatus(req, res) {
    try {
      const { status } = req.params;
      
      if (!['completed', 'pending', 'all'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid status. Use: completed, pending, or all',
          message: 'Invalid filter parameter'
        });
      }
      
      const result = await TaskService.filterTasksByStatus(status);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error filtering tasks'
      });
    }
  }
}
