import { elements } from './state.js';
import { initializeTheme, toggleTheme } from './theme.js';
import { loadTasks, addTask, toggleTask, deleteTask, applyFilters, clearAll } from './logic.js';

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    loadTasks();
    setupEventListeners();
});

function setupEventListeners() {
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.addTaskBtn.addEventListener('click', addTask);
    
    // Фильтры
    elements.searchInput.addEventListener('input', applyFilters);
    elements.filterCategory.addEventListener('change', applyFilters);
    elements.filterPriority.addEventListener('change', applyFilters);
    elements.sortBy.addEventListener('change', applyFilters);

    // Кнопки управления данными
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);
    
    // Делегирование событий для списка задач
    elements.taskList.addEventListener('click', (e) => {
        const item = e.target.closest('.task-item');
        if (!item) return;
        const id = Number(item.dataset.id);

        if (e.target.classList.contains('task-checkbox')) {
            toggleTask(id);
        } else if (e.target.classList.contains('btn-delete-task') || e.target.closest('.btn-delete-task')) {
            deleteTask(id);
        }
    });

   // Импорт/Экспорт (исправленная версия)
document.getElementById('exportBtn').addEventListener('click', () => {
    // Получаем данные из localStorage
    const data = localStorage.getItem('todoTasks');
    let parsedData;
    
    try {
        // Если data существует, парсим ее
        parsedData = data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Ошибка при парсинге данных:', error);
        parsedData = [];
    }
    
    // Форматируем JSON с отступами для читаемости
    const formattedData = JSON.stringify(parsedData, null, 2);
    const blob = new Blob([formattedData], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; 
    a.download = 'tasks.json'; 
    a.click();
    
    // Освобождаем память
    URL.revokeObjectURL(url);
});

document.getElementById('importBtn').addEventListener('click', () => elements.importFile.click());

elements.importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                // Парсим JSON и сохраняем в localStorage
                const importedData = JSON.parse(e.target.result);
                localStorage.setItem('todoTasks', JSON.stringify(importedData));
                loadTasks();
                alert('Данные успешно импортированы!');
            } catch (error) {
                console.error('Ошибка при импорте файла:', error);
                alert('Ошибка при импорте файла. Проверьте формат файла.');
            }
        };
        reader.onerror = () => {
            alert('Ошибка при чтении файла');
        };
        reader.readAsText(file);
    }
    // Сбрасываем значение input, чтобы можно было загрузить тот же файл снова
    e.target.value = '';
});
}
