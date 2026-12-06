const statuses = ['todo', 'doing', 'done'];

let tasks = [
  {
    id: 1,
    title: 'Create landing page wireframe',
    description: 'Map out the main sections and user journey for the new website.',
    category: 'DESIGN',
    priority: 'high',
    status: 'todo',
    dueDate: '2026-12-08'
  },
  {
    id: 2,
    title: 'Write project introduction',
    description: 'Prepare a clear overview of the project goals and key features.',
    category: 'CONTENT',
    priority: 'medium',
    status: 'todo',
    dueDate: '2026-12-10'
  },
  {
    id: 3,
    title: 'Build navigation component',
    description: 'Create a responsive navigation bar with clear page links.',
    category: 'DEVELOPMENT',
    priority: 'high',
    status: 'doing',
    dueDate: '2026-12-06'
  },
  {
    id: 4,
    title: 'Review competitor websites',
    description: 'Collect layout ideas and note useful patterns and interactions.',
    category: 'RESEARCH',
    priority: 'low',
    status: 'doing',
    dueDate: '2026-12-09'
  },
  {
    id: 5,
    title: 'Set up project repository',
    description: 'Initialize Git and organise the starter project files.',
    category: 'PLANNING',
    priority: 'medium',
    status: 'done',
    dueDate: '2026-12-03'
  },
  {
    id: 6,
    title: 'Define project requirements',
    description: 'List the core features and agree on the first milestone.',
    category: 'RESEARCH',
    priority: 'low',
    status: 'done',
    dueDate: '2026-12-02'
  }
];

let nextTaskId = Date.now();

const board = document.querySelector('#kanban-board');
const taskForm = document.querySelector('#task-form');
const taskTitleInput = document.querySelector('#task-title');
const taskPriorityInput = document.querySelector('#task-priority');
const formMessage = document.querySelector('#form-message');
const totalTasks = document.querySelector('#total-tasks');
const boardUpdateText = document.querySelector('#board-update-text');

/** Convert a value to safe text before placing it in an HTML template. */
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

/** Build one task card. All task content comes from the tasks array. */
function createTaskCard(task) {
  const currentStatusIndex = statuses.indexOf(task.status);
  const priority = ['low', 'medium', 'high'].includes(task.priority)
    ? task.priority
    : 'medium';
  const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);
  const isDone = task.status === 'done';
  const safeId = escapeHTML(task.id);
  const title = escapeHTML(task.title);
  const description = escapeHTML(task.description || 'No description added.');
  const rawCategory = task.category || 'TASK';
  const category = escapeHTML(rawCategory);
  const categoryClass = `category-${String(rawCategory).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const dueDate = escapeHTML(formatDueDate(task.dueDate));

  const moveLeftLabel = currentStatusIndex > 0
    ? `Move ${title} to ${statuses[currentStatusIndex - 1] === 'todo' ? 'To Do' : 'In Progress'}`
    : 'Task is already in To Do';
  const moveRightLabel = currentStatusIndex < statuses.length - 1
    ? `Move ${title} to ${statuses[currentStatusIndex + 1] === 'doing' ? 'In Progress' : 'Done'}`
    : 'Task is already in Done';

  return `
    <article class="task-card ${isDone ? 'completed-card' : ''}" data-task-card="${safeId}">
      <div class="card-topline">
        <span class="task-category ${categoryClass}">${category}</span>
        <span class="card-menu" aria-hidden="true">···</span>
      </div>
      <h4 class="task-title">${title}</h4>
      <p class="task-description">${description}</p>
      <div class="card-footer">
        <span class="priority-label priority-${priority}"><span class="priority-dot"></span>${priorityLabel}</span>
        <span class="due-date ${isDone ? 'due-complete' : ''}"><span aria-hidden="true">${isDone ? '✓' : '◷'}</span> ${dueDate}</span>
      </div>
      <div class="card-actions" aria-label="Task actions">
        <button class="card-action" type="button" data-action="move-left" data-id="${safeId}" aria-label="${moveLeftLabel}" title="Move left" ${currentStatusIndex <= 0 ? 'disabled' : ''}>←</button>
        <button class="card-action" type="button" data-action="move-right" data-id="${safeId}" aria-label="${moveRightLabel}" title="Move right" ${currentStatusIndex >= statuses.length - 1 ? 'disabled' : ''}>→</button>
        <button class="card-action delete-action" type="button" data-action="delete" data-id="${safeId}" aria-label="Delete ${title}" title="Delete task">Delete</button>
      </div>
    </article>
  `;
}

/** Rebuild every column and its count from the tasks array. */
function render() {
  statuses.forEach((status) => {
    const taskList = document.querySelector(`[data-task-list="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);
    const emptyMessage = document.querySelector(`[data-empty="${status}"]`);
    const columnTasks = tasks.filter((task) => task.status === status);

    taskList.innerHTML = columnTasks.map(createTaskCard).join('');
    count.textContent = columnTasks.length;
    emptyMessage.hidden = columnTasks.length > 0;
  });

  totalTasks.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  boardUpdateText.textContent = 'Updated just now';
}

/** Show a small accessible message below the add-task form. */
function showFormMessage(message, type = '') {
  formMessage.textContent = message;
  formMessage.classList.toggle('form-message-error', type === 'error');
  formMessage.classList.toggle('form-message-success', type === 'success');
}

// Add a task without reloading the page.
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  if (!title) {
    showFormMessage('Please enter a task title before adding it.', 'error');
    taskTitleInput.focus();
    return;
  }

  const selectedPriority = taskPriorityInput.value;
  const priority = ['low', 'medium', 'high'].includes(selectedPriority)
    ? selectedPriority
    : 'medium';

  tasks.push({
    id: nextTaskId++,
    title,
    description: 'Added just now.',
    category: 'NEW TASK',
    priority,
    status: 'todo',
    dueDate: ''
  });

  taskForm.reset();
  showFormMessage('Task added successfully to To Do.', 'success');
  render();
  taskTitleInput.focus();
});

// One delegated click listener handles buttons on every dynamically rendered card.
board.addEventListener('click', (event) => {
  const clickedButton = event.target.closest('button[data-action][data-id]');
  if (!clickedButton || !board.contains(clickedButton)) return;

  const taskId = Number(clickedButton.dataset.id);
  const action = clickedButton.dataset.action;
  const task = tasks.find((item) => item.id === taskId);

  if (!task) return;

  if (action === 'delete') {
    const shouldDelete = window.confirm(`Delete "${task.title}"?`);
    if (!shouldDelete) return;

    tasks = tasks.filter((item) => item.id !== taskId);
    showFormMessage('Task deleted.', 'success');
    render();
    return;
  }

  if (action === 'move-left' || action === 'move-right') {
    const currentIndex = statuses.indexOf(task.status);
    const direction = action === 'move-left' ? -1 : 1;
    const nextIndex = currentIndex + direction;

    // Ignore invalid moves at the first or last column.
    if (nextIndex < 0 || nextIndex >= statuses.length) return;

    task.status = statuses[nextIndex];
    showFormMessage(`Moved "${task.title}" to ${statuses[nextIndex] === 'todo' ? 'To Do' : statuses[nextIndex] === 'doing' ? 'In Progress' : 'Done'}.`, 'success');
    render();
  }
});

// Draw the initial sample tasks when the page loads.
render();
