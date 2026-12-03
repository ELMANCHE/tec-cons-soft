import { Server } from 'socket.io';
import { AuthService } from '../../business/services/AuthService.js';

export class WebSocketController {
  static io = null;

  //Inicializa el servidor Socket.io

  static initialize(httpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    // Autenticación JWT en el handshake de Socket.io
    this.io.use((socket, next) => {
      const token = socket.handshake.auth?.token;
      const decoded = token ? AuthService.verifyToken(token) : null;

      if (!decoded) {
        return next(new Error('Authentication required'));
      }

      socket.user = decoded;
      next();
    });

    this.io.on('connection', (socket) => {
      console.log(`Cliente conectado: ${socket.id}`);

      // Evento cuando un cliente se une
      socket.on('join', () => {
        console.log(`Cliente ${socket.id} se unió al canal de tareas`);
      });

      // Evento cuando un cliente se desconecta
      socket.on('disconnect', () => {
        console.log(`Cliente desconectado: ${socket.id}`);
      });
    });

    console.log('WebSocket server initialized');
  }

  /**
   * Emite evento cuando se crea una tarea
   */
  static emitTaskCreated(task) {
    if (this.io) {
      this.io.emit('task:created', task);
      console.log(`Evento emitido: task:created - ${task.title}`);
    }
  }

  /**
   * Emite evento cuando se actualiza una tarea
   */
  static emitTaskUpdated(task) {
    if (this.io) {
      this.io.emit('task:updated', task);
      console.log(`Evento emitido: task:updated - ${task.title}`);
    }
  }

  /**
   * Emite evento cuando se elimina una tarea
   */
  static emitTaskDeleted(taskId) {
    if (this.io) {
      this.io.emit('task:deleted', { id: taskId });
      console.log(`Evento emitido: task:deleted - ID: ${taskId}`);
    }
  }

  /**
   * Emite evento cuando se toggleará el estado de una tarea
   */
  static emitTaskToggled(task) {
    if (this.io) {
      this.io.emit('task:toggled', task);
      console.log(`Evento emitido: task:toggled - ${task.title}`);
    }
  }

  /**
   * Emite evento para recargar todas las tareas
   */
  static emitTasksReload() {
    if (this.io) {
      this.io.emit('tasks:reload');
      console.log('Evento emitido: tasks:reload');
    }
  }
}
