import { state, STORAGE_KEY, elements } from './state.js';
import { renderTasks } from './view.js';

export function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    state.tasks = saved ? JSON.parse(saved) : [];
    applyFilters();
}

export function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

export function addTask() {
    const text = elements.taskInput.value.trim();
    if (!text) return alert('Введите задачу!');

    const newTask = {
        id: Date.now(),
        text: text,
        category: elements.categorySelect.value || 'Личное',
        priority: elements.prioritySelect.value || 'normal',
        deadline: elements.deadlineInput.value || null,
        completed: false,
        createdAt: new Date().toISOString()
    };

    state.tasks.unshift(newTask);
    saveTasks();
    
    // Сброс формы
    elements.taskInput.value = '';
    elements.categorySelect.value = '';
    elements.prioritySelect.value = 'normal';
    elements.deadlineInput.value = '';
    
    applyFilters();
}

export function deleteTask(id) {
    if (confirm('Удалить задачу?')) {
        state.tasks = state.tasks.filter(t => t.id !== id);
        saveTasks();
        applyFilters();
    }
}

export function toggleTask(id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        applyFilters();
    }
}

export function applyFilters() {
    let result = [...state.tasks];
    const search = elements.searchInput.value.toLowerCase();
    const cat = elements.filterCategory.value;
    const prio = elements.filterPriority.value;
    const sort = elements.sortBy.value;

    if (search) result = result.filter(t => t.text.toLowerCase().includes(search));
    if (cat) result = result.filter(t => t.category === cat);
    if (prio) result = result.filter(t => t.priority === prio);

    if (sort === 'priority') {
        const order = { high: 0, medium: 1, normal: 2, low: 3 };
        result.sort((a, b) => order[a.priority] - order[b.priority]);
    } else if (sort === 'deadline') {
        result.sort((a, b) => new Date(a.deadline || '9999') - new Date(b.deadline || '9999'));
    } else if (sort === 'alphabetical') {
        result.sort((a, b) => a.text.localeCompare(b.text));
    }

    state.filteredTasks = result;
    renderTasks();
}

export function clearAll() {
    if(confirm('Вы уверены? Это удалит ВСЕ задачи!')) {
        state.tasks = [];
        saveTasks();
        applyFilters();
    }
}
