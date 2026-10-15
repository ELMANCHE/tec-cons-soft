import i18next from 'i18next';

i18next.init({
    lng: 'es',
    fallbackLng: 'en',
    debug: false,
    resources: {
      es: {
        translation: {
          // General
          title: 'Gestor de Tareas',
          subtitle: 'Aplicación de Arquitectura N-Capas',
          loading: 'Cargando...',
          refresh: 'ACTUALIZAR DATOS',

          // Form
          newTask: 'NUEVA TAREA',
          titleLabel: 'Título *',
          titlePlaceholder: 'Ingrese el título de la tarea...',
          descriptionLabel: 'Descripción',
          descriptionPlaceholder: 'Agregue detalles de la tarea...',
          create: 'CREAR',

          // Tasks
          tasks: 'TAREAS',
          emptyState: 'No hay tareas disponibles. Cree una para comenzar.',
          complete: 'COMPLETAR',
          undo: 'DESHACER',
          delete: 'ELIMINAR',
          deleteConfirm: '¿Está seguro de que desea eliminar esta tarea?',

          // Messages
          taskCreated: 'Tarea creada exitosamente',
          taskDeleted: 'Tarea eliminada exitosamente',
          taskUpdated: 'Tarea actualizada exitosamente',
          titleRequired: 'El título es requerido',
          errorLoading: 'Error al cargar tareas',
          errorCreating: 'Error al crear tarea',
          errorUpdating: 'Error al actualizar',
          errorDeleting: 'Error al eliminar tarea',

          // External API
          externalApi: 'API EXTERNA',
          errorExternal: 'Error al cargar datos externos',

          // Architecture
          architecture: 'ARQUITECTURA',
          presentation: 'Presentación: Interfaz de usuario y manejo HTTP',
          business: 'Negocio: Validación y lógica de negocio',
          data: 'Datos: Acceso a base de datos y persistencia',
          database: 'Base de Datos: Almacenamiento NeonDB PostgreSQL'
        }
      },
      en: {
        translation: {
          // General
          title: 'Task Manager',
          subtitle: 'N-Layer Architecture Application',
          loading: 'LOADING...',
          refresh: 'REFRESH DATA',

          // Form
          newTask: 'NEW TASK',
          titleLabel: 'Title *',
          titlePlaceholder: 'Enter task title...',
          descriptionLabel: 'Description',
          descriptionPlaceholder: 'Add task details...',
          create: 'CREATE',

          // Tasks
          tasks: 'TASKS',
          emptyState: 'No tasks available. Create one to get started.',
          complete: 'COMPLETE',
          undo: 'UNDO',
          delete: 'DELETE',
          deleteConfirm: 'Are you sure you want to delete this task?',

          // Messages
          taskCreated: 'Task created successfully',
          taskDeleted: 'Task deleted successfully',
          taskUpdated: 'Task updated successfully',
          titleRequired: 'Title is required',
          errorLoading: 'Error loading tasks',
          errorCreating: 'Error creating task',
          errorUpdating: 'Error updating',
          errorDeleting: 'Error deleting task',

          // External API
          externalApi: 'EXTERNAL API',
          errorExternal: 'Error loading external data',

          // Architecture
          architecture: 'ARCHITECTURE',
          presentation: 'Presentation: User interface and HTTP handling',
          business: 'Business: Validation and business logic',
          data: 'Data: Database access and persistence',
          database: 'Database: NeonDB PostgreSQL storage'
        }
      }
    }
  });

export default i18next;
