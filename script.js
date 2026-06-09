// === 1. ХРАНИЛИЩЕ ДАННЫХ И СОСТОЯНИЕ ===

const STORAGE_KEY = 'todoListData';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Текущее состояние интерфейса
let currentFilter = 'all'; // 'all', 'done', 'todo'
let currentSort = 'newest'; // 'newest', 'oldest', 'az', 'za'

// DOM-элементы
const taskListEl = document.getElementById('taskList');
const inputEl = document.querySelector('.input-field');
const btnCreate = document.querySelector('.btn-create');
const btnClear = document.querySelector('.btn-clear');

// Элементы фильтров
const filterLinks = document.querySelectorAll('.filter-link');
const countDoneEl = document.getElementById('countDone');
const countTodoEl = document.getElementById('countTodo');
const countAllEl = document.getElementById('countAll');

// Элементы сортировки
const sortToggle = document.querySelector('.sort-toggle');
const sortMenu = document.querySelector('.sort-menu');
const sortOptions = document.querySelectorAll('.sort-menu li');


// === 2. ФУНКЦИИ РАБОТЫ С ДАННЫМИ ===

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(text) {
    if (!text.trim()) return;

    const newTask = {
        id: Date.now(),
        text: text.trim(),
        date: new Date().toLocaleString('ru-RU', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        timestamp: Date.now(), // Сохраняем время в мс для точной сортировки
        isCompleted: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    inputEl.value = '';
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.isCompleted = !task.isCompleted;
        saveTasks();
        renderTasks();
    }
}

function clearAllTasks() {
    if (confirm('Точно удалить все задачи?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
}


// === 3. ЛОГИКА ФИЛЬТРАЦИИ И СОРТИРОВКИ ===

function getFilteredAndSortedTasks() {
    // 1. Фильтрация
    let result = tasks.filter(task => {
        if (currentFilter === 'done') return task.isCompleted;
        if (currentFilter === 'todo') return !task.isCompleted;
        return true; // 'all'
    });

    // 2. Сортировка
    result.sort((a, b) => {
        switch (currentSort) {
            case 'newest':
                return b.timestamp - a.timestamp;
            case 'oldest':
                return a.timestamp - b.timestamp;
            case 'az':
                return a.text.localeCompare(b.text, 'ru');
            case 'za':
                return b.text.localeCompare(a.text, 'ru');
            default:
                return 0;
        }
    });

    return result;
}


// === 4. РЕНДЕРИНГ ===

function renderTasks() {
    taskListEl.innerHTML = '';

    // Получаем обработанный список
    const displayTasks = getFilteredAndSortedTasks();

    // Обновляем счетчики (всегда считаем от полного списка tasks)
    const doneCount = tasks.filter(t => t.isCompleted).length;
    const todoCount = tasks.filter(t => !t.isCompleted).length;
    
    countDoneEl.textContent = doneCount;
    countTodoEl.textContent = todoCount;
    countAllEl.textContent = tasks.length;

    // Отрисовка
    displayTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.isCompleted ? 'task-item--completed' : ''}`;
        
        taskEl.innerHTML = `
            <div class="task-content">
                <span class="task-check">✓</span>
                <div class="task-info">
                    <span class="task-text">${task.text}</span>
                    <span class="task-date">от ${task.date}</span>
                </div>
            </div>
            <button class="task-delete" aria-label="Удалить задачу">×</button>
        `;

        taskEl.querySelector('.task-content').addEventListener('click', () => toggleTask(task.id));
        taskEl.querySelector('.task-delete').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTask(task.id);
        });

        taskListEl.appendChild(taskEl);
    });
}

// Обновление активного класса у фильтров
function updateFilterUI() {
    filterLinks.forEach(link => {
        if (link.dataset.filter === currentFilter) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Обновление текста кнопки сортировки
function updateSortUI() {
    const sortLabels = {
        'newest': 'Самые новые',
        'oldest': 'Самые старые',
        'az': 'А-Я',
        'za': 'Я-А'
    };
    // Можно менять текст кнопки, а можно оставить "Все (N) ⇅" как на макете
    // Для простоты оставим статику, но меню будет работать
}


// === 5. ОБРАБОТЧИКИ СОБЫТИЙ ===

// Ввод задач
btnCreate.addEventListener('click', () => addTask(inputEl.value));
inputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask(inputEl.value);
});
btnClear.addEventListener('click', clearAllTasks);

// Фильтры
filterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        currentFilter = link.dataset.filter;
        updateFilterUI();
        renderTasks();
    });
});

// Сортировка: открытие/закрытие меню
sortToggle.addEventListener('click', (e) => {
    e.preventDefault();
    sortMenu.classList.toggle('hidden');
});

// Сортировка: выбор пункта
sortOptions.forEach(option => {
    option.addEventListener('click', () => {
        currentSort = option.dataset.sort;
        sortMenu.classList.add('hidden'); // Закрываем меню после выбора
        renderTasks();
    });
});

// Закрытие меню сортировки при клике вне его
document.addEventListener('click', (e) => {
    if (!sortToggle.contains(e.target) && !sortMenu.contains(e.target)) {
        sortMenu.classList.add('hidden');
    }
});


// === 6. ЗАПУСК ===
updateFilterUI();
renderTasks();