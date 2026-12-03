/**
 * Web Worker - Filtrado y ordenamiento de tareas en un hilo separado
 * Recibe: { tasks: [], filter: 'all' | 'completed' | 'pending' }
 * Devuelve: array de tareas filtradas y ordenadas por created_at descendente
 */
self.onmessage = (event) => {
    const { tasks, filter } = event.data;

    let result = Array.isArray(tasks) ? [...tasks] : [];

    if (filter === 'completed') {
        result = result.filter(task => task.completed);
    } else if (filter === 'pending') {
        result = result.filter(task => !task.completed);
    }

    result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    self.postMessage(result);
};
