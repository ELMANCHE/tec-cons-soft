import { TaskService } from '../../business/services/TaskService.js';

export class TaskController {
  
  static async getAllTasks(req, res) {
    try {
      const tasks = await TaskService.getAllTasks();
      res.status(200).json({
        success: true,
        data: tasks,
        message: 'Tasks retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message,
        message: 'Error retrieving tasks'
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
        message: 'Task retrieved successfully'
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message,
        message: 'Task not found'
      });
    }
  }

  static async createTask(req, res) {
    try {
      const { title, description } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: 'Title is required',
          message: 'Missing required fields'
        });
      }

      const newTask = await TaskService.createTask(title, description || '');
      res.status(201).json({
        success: true,
        data: newTask,
        message: 'Task created successfully'
      });
    } catch (error) {
      const statusCode = error.message.includes('already exists') ? 409 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: 'Error creating task'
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
          error: 'Title is required',
          message: 'Missing required fields'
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
        message: 'Task updated successfully'
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: 'Error updating task'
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
        message: 'Task status updated'
      });
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: 'Error updating status'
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
          message: 'Task deleted successfully'
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }
    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        message: 'Error deleting task'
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
