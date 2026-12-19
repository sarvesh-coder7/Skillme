const statuses = ['todo', 'doing', 'done'];
const STORAGE_KEY = 'taskflow-kanban-tasks';

const board = document.querySelector('#kanban-board');
const taskForm = document.querySelector('#task-form');
const taskTitleInput = document.querySelector('#task-title');
const taskPriorityInput = document.querySelector('#task-priority');
const taskDueDateInput = document.querySelector('#task-due-date');
const formMessage = document.querySelector('#form-message');
const totalTasks = document.querySelector('#total-tasks');
const boardUpdateText = document.querySelector('#board-update-text');
const searchInput = document.querySelector('#task-search');
const priorityFilter = document.querySelector('#priority-filter');
const importButton = document.querySelector('#import-tasks');
const clearButton = document.querySelector('#clear-board');
const completionProgressValue = document.querySelector('#completion-progress-value');
const completionProgressTrack = document.querySelector('#completion-progress-track');
const completionProgressFill = document.querySelector('#completion-progress-fill');

let storageAvailable = true;
let isImporting = false;
let nextTaskId = Date.now();
let draggedTaskId = null;

/** Keep only valid task records when loading saved JSON. */
function loadTasks() {
  try {
    const savedTasks = window.localStorage.getItem(STORAGE_KEY);
    if (!savedTasks) return [];

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) return [];

    return parsedTasks
      .filter((task) => task && typeof task === 'object' && String(task.title || '').trim())
      .map((task, index) => ({
        id: task.id ?? `restored-${index}-${Date.now()}`,
        title: String(task.title).trim(),
        description: String(task.description || 'No description added.'),
        category: String(task.category || 'TASK'),
        priority: ['low', 'medium', 'high'].includes(task.priority) ? task.priority : 'medium',
        status: statuses.includes(task.status) ? task.status : 'todo',
        dueDate: typeof task.dueDate === 'string' ? task.dueDate : ''
      }));
  } catch (error) {
    console.warn('Could not read saved tasks from localStorage:', error);
    storageAvailable = false;
    return [];
  }
}

/** Save the current task array. localStorage stores strings, so use JSON.stringify. */
function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    storageAvailable = true;
    return true;
  } catch (error) {
    console.error('Could not save tasks to localStorage:', error);
    storageAvailable = false;
    return false;
  }
}

let tasks = loadTasks();

/** Escape dynamic content before inserting it into the card template. */
function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/** Format a YYYY-MM-DD date without shifting it across time zones. */
function formatDueDate(dateString) {
  if (!dateString) return 'No due date';

  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'No due date';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short'
  }).format(date);
}

/** Return true when an unfinished task has a due date before today's local date. */
function isOverdue(dateString, status) {
  if (!dateString || status === 'done') return false;

  const dueDate = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(dueDate.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  return dueDate < today;
}

function showMessage(message, type = '') {
  formMessage.textContent = message;
  formMessage.classList.toggle('form-message-error', type === 'error');
  formMessage.classList.toggle('form-message-success', type === 'success');
}

/** Return the tasks that match the current search and priority controls. */
function getVisibleTasks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedPriority = priorityFilter.value;

  return tasks.filter((task) => {
    const matchesTitle = task.title.toLowerCase().includes(searchTerm);
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
    return matchesTitle && matchesPriority;
  });
}

/** Build one card from the task data. */
function createTaskCard(task) {
  const currentStatusIndex = statuses.indexOf(task.status);
  const priority = ['low', 'medium', 'high'].includes(task.priority) ? task.priority : 'medium';
  const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);
  const isDone = task.status === 'done';
  const overdue = isOverdue(task.dueDate, task.status);
  const safeId = escapeHTML(task.id);
  const title = escapeHTML(task.title);
  const description = escapeHTML(task.description || 'No description added.');
  const rawCategory = task.category || 'TASK';
  const category = escapeHTML(rawCategory);
  const categoryClass = `category-${String(rawCategory).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const dueDate = escapeHTML(formatDueDate(task.dueDate));
  const dueDateLabel = overdue ? `Overdue · ${dueDate}` : dueDate;

  return `
    <article class="task-card ${isDone ? 'completed-card' : ''} ${overdue ? 'overdue-card' : ''}" data-task-card="${safeId}" draggable="true" aria-roledescription="draggable task">
      <div class="card-topline">
        <span class="task-category ${categoryClass}">${category}</span>
        <span class="drag-indicator" aria-hidden="true" title="Drag to another column">⠿</span>
      </div>
      <h4 class="task-title">${title}</h4>
      <p class="task-description">${description}</p>
      <div class="card-footer">
        <span class="priority-label priority-${priority}"><span class="priority-dot"></span>${priorityLabel}</span>
        <span class="due-date ${isDone ? 'due-complete' : overdue ? 'due-overdue' : ''}" ${overdue ? 'aria-label="Overdue task, due ' + dueDate + '"' : ''}><span aria-hidden="true">${overdue ? '!' : isDone ? '✓' : '◷'}</span> ${dueDateLabel}</span>
      </div>
      <div class="card-actions" aria-label="Task actions">
        <button class="card-action" type="button" data-action="move-left" data-id="${safeId}" aria-label="Move ${title} left" title="Move left" ${currentStatusIndex <= 0 ? 'disabled' : ''}>←</button>
        <button class="card-action" type="button" data-action="move-right" data-id="${safeId}" aria-label="Move ${title} right" title="Move right" ${currentStatusIndex >= statuses.length - 1 ? 'disabled' : ''}>→</button>
        <button class="card-action delete-action" type="button" data-action="delete" data-id="${safeId}" aria-label="Delete ${title}" title="Delete task">Delete</button>
      </div>
    </article>
  `;
}

/** Redraw the board from the tasks array without changing saved data. */
function render() {
  const visibleTasks = getVisibleTasks();
  const hasActiveFilters = Boolean(searchInput.value.trim()) || priorityFilter.value !== 'all';

  statuses.forEach((status) => {
    const taskList = document.querySelector(`[data-task-list="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);
    const emptyMessage = document.querySelector(`[data-empty="${status}"]`);
    const columnTasks = visibleTasks.filter((task) => task.status === status);

    taskList.innerHTML = columnTasks.map(createTaskCard).join('');
    count.textContent = columnTasks.length;
    emptyMessage.hidden = columnTasks.length > 0;
    emptyMessage.textContent = hasActiveFilters ? 'No matching tasks' : 'No tasks here yet';
  });

  if (hasActiveFilters) {
    totalTasks.textContent = `Showing ${visibleTasks.length} of ${tasks.length}`;
    boardUpdateText.textContent = 'Filtered view';
  } else {
    totalTasks.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
    boardUpdateText.textContent = storageAvailable ? 'Saved on this device' : 'Local saving unavailable';
  }

  const completedCount = tasks.filter((task) => task.status === 'done').length;
  const completionPercent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  completionProgressValue.textContent = `${completedCount} of ${tasks.length} completed · ${completionPercent}%`;
  completionProgressFill.style.width = `${completionPercent}%`;
  completionProgressTrack.setAttribute('aria-valuenow', String(completionPercent));
}

/** Save, redraw, and report the result after a data-changing action. */
function saveAndRender(successMessage) {
  const saved = saveTasks();
  render();

  if (saved) {
    showMessage(successMessage, 'success');
  } else {
    showMessage('Your change is visible, but this browser could not save it. Check localStorage permissions.', 'error');
  }
}

// Add a task without reloading the page.
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  if (!title) {
    showMessage('Please enter a task title before adding it.', 'error');
    taskTitleInput.focus();
    return;
  }

  const selectedPriority = taskPriorityInput.value;
  const priority = ['low', 'medium', 'high'].includes(selectedPriority) ? selectedPriority : 'medium';

  tasks.push({
    id: `task-${nextTaskId++}`,
    title,
    description: 'Added just now.',
    category: 'NEW TASK',
    priority,
    status: 'todo',
    dueDate: taskDueDateInput.value || ''
  });

  taskForm.reset();
  saveAndRender('Task added and saved to To Do.');
  taskTitleInput.focus();
});

// Event delegation: one listener handles actions on all dynamically rendered cards.
board.addEventListener('click', (event) => {
  const clickedButton = event.target.closest('button[data-action][data-id]');
  if (!clickedButton || !board.contains(clickedButton)) return;

  const taskId = clickedButton.dataset.id;
  const action = clickedButton.dataset.action;
  const task = tasks.find((item) => String(item.id) === String(taskId));
  if (!task) return;

  if (action === 'delete') {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    tasks = tasks.filter((item) => String(item.id) !== String(taskId));
    saveAndRender('Task deleted.');
    return;
  }

  if (action === 'move-left' || action === 'move-right') {
    const currentIndex = statuses.indexOf(task.status);
    const direction = action === 'move-left' ? -1 : 1;
    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= statuses.length) return;

    task.status = statuses[nextIndex];
    const statusLabel = task.status === 'todo' ? 'To Do' : task.status === 'doing' ? 'In Progress' : 'Done';
    saveAndRender(`Task moved to ${statusLabel}.`);
  }
});

/** Start dragging a task card and transfer its stable task ID. */
board.addEventListener('dragstart', (event) => {
  const card = event.target.closest('[data-task-card]');
  if (!card || !board.contains(card)) return;

  draggedTaskId = card.dataset.taskCard;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(draggedTaskId));
  }
  card.classList.add('is-dragging');
});

/** Allow dropping over any part of a column, including its empty area. */
board.addEventListener('dragover', (event) => {
  const column = event.target.closest('.kanban-column[data-status]');
  if (!column || !board.contains(column)) return;

  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  board.querySelectorAll('.kanban-column.drag-over').forEach((item) => {
    if (item !== column) item.classList.remove('drag-over');
  });
  column.classList.add('drag-over');
});

board.addEventListener('dragenter', (event) => {
  const column = event.target.closest('.kanban-column[data-status]');
  if (!column || !board.contains(column)) return;
  event.preventDefault();
  column.classList.add('drag-over');
});

board.addEventListener('dragleave', (event) => {
  const column = event.target.closest('.kanban-column[data-status]');
  if (!column || !board.contains(column)) return;
  if (event.relatedTarget && column.contains(event.relatedTarget)) return;
  column.classList.remove('drag-over');
});

/** Move the dragged task into the target column and persist the new status. */
board.addEventListener('drop', (event) => {
  const column = event.target.closest('.kanban-column[data-status]');
  if (!column || !board.contains(column)) return;

  event.preventDefault();
  const taskId = event.dataTransfer?.getData('text/plain') || draggedTaskId;
  const targetStatus = column.dataset.status;
  const task = tasks.find((item) => String(item.id) === String(taskId));

  if (task && statuses.includes(targetStatus) && task.status !== targetStatus) {
    task.status = targetStatus;
    const statusLabel = targetStatus === 'todo' ? 'To Do' : targetStatus === 'doing' ? 'In Progress' : 'Done';
    saveAndRender(`Task moved to ${statusLabel} by drag-and-drop.`);
  }

  draggedTaskId = null;
  board.querySelectorAll('.task-card.is-dragging, .kanban-column.drag-over').forEach((element) => {
    element.classList.remove('is-dragging', 'drag-over');
  });
});

board.addEventListener('dragend', () => {
  draggedTaskId = null;
  board.querySelectorAll('.task-card.is-dragging, .kanban-column.drag-over').forEach((element) => {
    element.classList.remove('is-dragging', 'drag-over');
  });
});

// Search and priority filtering only change what is displayed, not the saved tasks.
searchInput.addEventListener('input', render);
priorityFilter.addEventListener('change', render);

/** Import five starter tasks from JSONPlaceholder and avoid duplicate imports. */
async function importStarterTasks() {
  if (isImporting) return;

  isImporting = true;
  importButton.disabled = true;
  importButton.innerHTML = '<span aria-hidden="true">↻</span> Importing...';
  showMessage('Fetching five starter tasks from JSONPlaceholder...', '');

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const apiItems = await response.json();
    if (!Array.isArray(apiItems)) {
      throw new Error('The API returned an unexpected response.');
    }

    const existingIds = new Set(tasks.map((task) => String(task.id)));
    const importedTasks = apiItems
      .filter((item) => item && item.id !== undefined && String(item.title || '').trim())
      .filter((item) => !existingIds.has(`api-${item.id}`))
      .map((item) => ({
        id: `api-${item.id}`,
        title: String(item.title).trim(),
        description: 'Starter task imported from JSONPlaceholder.',
        category: 'API IMPORT',
        priority: 'medium',
        status: item.completed ? 'done' : 'todo',
        dueDate: ''
      }));

    if (importedTasks.length === 0) {
      showMessage('These starter tasks have already been imported.', 'success');
      return;
    }

    tasks = [...tasks, ...importedTasks];
    saveAndRender(`Imported ${importedTasks.length} starter tasks successfully.`);
  } catch (error) {
    console.error('Could not import starter tasks:', error);
    showMessage('Could not import tasks. Check your internet connection and try again.', 'error');
  } finally {
    isImporting = false;
    importButton.disabled = false;
    importButton.innerHTML = '<span aria-hidden="true">↻</span> Import sample tasks';
  }
}

importButton.addEventListener('click', importStarterTasks);

// Optional stretch goal: clear all saved tasks after confirmation.
clearButton.addEventListener('click', () => {
  if (tasks.length === 0) {
    showMessage('The board is already empty.');
    return;
  }

  if (!window.confirm('Clear all tasks from this board? This cannot be undone.')) return;

  tasks = [];
  searchInput.value = '';
  priorityFilter.value = 'all';
  saveAndRender('Board cleared. Your empty board has been saved.');
});

// Load saved tasks on startup. A missing or invalid storage value safely becomes [].
render();
