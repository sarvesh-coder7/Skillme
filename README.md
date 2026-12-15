# Taskflow — Kanban Board (Week 3)

A responsive Kanban board built with **HTML, CSS, and JavaScript**. Week 3 adds persistent task storage, starter-task import from a public API, and live task filtering to the Week 2 add/move/delete functionality.

## Week 3 features

- Add a task with a selected priority.
- Move tasks between To Do, In Progress, and Done.
- Delete tasks after confirmation.
- Save tasks in `localStorage` and restore them after refreshing the page.
- Import five starter tasks from JSONPlaceholder using `fetch` and `async`/`await`.
- Map API tasks to the board: completed items go to Done; incomplete items go to To Do.
- Show an importing state and a friendly error message if the request fails.
- Search task titles as the user types without modifying saved task data.
- Filter visible tasks by priority.
- Clear the board after confirmation.
- Keep the board responsive on desktop, tablet, and mobile screens.

## Project files

```text
Skillme-main/
├── index.html   # Accessible page structure and board controls
├── style.css    # Responsive layout and component styles
├── script.js    # Task state, localStorage, API import, search, and actions
└── README.md    # Project documentation
```

## Run locally

1. Open this folder in Visual Studio Code.
2. Start the page with the **Live Server** extension.
3. Add a task, then refresh the page to confirm it is saved.
4. Click **Import sample tasks** while connected to the internet.
5. Try searching, filtering by priority, moving tasks, deleting tasks, and clearing the board.

> Use Live Server or another local web server rather than opening the HTML file directly. The starter-task import requires an internet connection.

## Data and API

- Tasks are stored in the browser under the localStorage key `taskflow-kanban-tasks`.
- Storage is local to the browser and device. It is not a shared database or cloud backup.
- Starter tasks are requested from `https://jsonplaceholder.typicode.com/todos?_limit=5`.
- Imported task IDs are prefixed with `api-` so repeated imports do not create duplicates.

## GitHub update

This project is intended to replace the Week 2 project files in the same repository. Keep the repository's existing Git history and remote.

```bash
git add .
git commit -m "Week 3: Add local storage, API import and search"
git push
```

## Technologies

- HTML5
- CSS3 (Grid, Flexbox, custom properties, and media queries)
- Vanilla JavaScript (DOM events, event delegation, `fetch`, `async`/`await`)
- Browser `localStorage`
- JSONPlaceholder public API
