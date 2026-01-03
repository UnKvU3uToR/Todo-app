export const STORAGE_KEY = 'todoTasks';
export const THEME_KEY = 'todoTheme';

// Состояние приложения
export const state = {
    tasks: [],
    filteredTasks: []
};

// DOM элементы (кэшируем для использования везде)
export const elements = {
    taskInput: document.getElementById('taskInput'),
    categorySelect: document.getElementById('categorySelect'),
    prioritySelect: document.getElementById('prioritySelect'),
    deadlineInput: document.getElementById('deadlineInput'),
    taskList: document.getElementById('taskList'),
    emptyState: document.getElementById('emptyState'),
    themeToggle: document.getElementById('themeToggle'),
    searchInput: document.getElementById('searchInput'),
    filterCategory: document.getElementById('filterCategory'),
    filterPriority: document.getElementById('filterPriority'),
    sortBy: document.getElementById('sortBy'),
    addTaskBtn: document.getElementById('addTaskBtn'),
    importFile: document.getElementById('importFile'),
    // Статистика
    totalTasks: document.getElementById('totalTasks'),
    completedTasks: document.getElementById('completedTasks'),
    pendingTasks: document.getElementById('pendingTasks'),
    overdueTasks: document.getElementById('overdueTasks')
};
