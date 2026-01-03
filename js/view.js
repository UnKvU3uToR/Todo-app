import { state, elements } from './state.js';

export function renderTasks() {
    elements.taskList.innerHTML = '';
    
    if (state.filteredTasks.length === 0) {
        elements.emptyState.classList.remove('hidden');
        elements.taskList.style.display = 'none';
    } else {
        elements.emptyState.classList.add('hidden');
        elements.taskList.style.display = 'block';
        
        state.filteredTasks.forEach(task => {
            const li = document.createElement('li');
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isOverdue = task.deadline && new Date(task.deadline) < today && !task.completed;
            
            li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`;
            li.dataset.id = task.id; // Для делегирования событий

            const deadlineText = task.deadline ? new Date(task.deadline).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <div class="task-info">
                    <div class="task-text">${task.text}</div>
                    <div class="task-meta">
                        <span class="task-badge">${task.category}</span>
                        <span class="task-badge priority-${task.priority}">
                            ${getPriorityLabel(task.priority)}
                        </span>
                        ${deadlineText ? `<span class="task-deadline ${isOverdue ? 'overdue' : ''}">📅 ${deadlineText}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-delete-task" title="Удалить">🗑️</button>
                </div>
            `;
            elements.taskList.appendChild(li);
        });
    }
    updateStats();
}

function getPriorityLabel(p) {
    const map = { 'high': 'Высокий', 'medium': 'Средний', 'normal': 'Обычный', 'low': 'Низкий' };
    return map[p] || 'Обычный';
}

function updateStats() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const today = new Date(); today.setHours(0,0,0,0);
    const overdue = state.tasks.filter(t => !t.completed && t.deadline && new Date(t.deadline) < today).length;

    elements.totalTasks.textContent = total;
    elements.completedTasks.textContent = completed;
    elements.pendingTasks.textContent = pending;
    elements.overdueTasks.textContent = overdue;
}
