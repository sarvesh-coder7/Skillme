# Taskflow — Kanban Board

A beginner-friendly, responsive Kanban board built with **HTML5** and **CSS3**. This version focuses on semantic page structure, reusable task-card styling, CSS variables, and a three-column layout. The task form is intentionally visual only; JavaScript functionality is reserved for the next stage.

## Preview

Open `index.html` in any modern web browser. No installation or build tools are required.

## Project files

```text
kanban-board/
├── index.html   # Semantic page structure and sample tasks
├── style.css    # Layout, responsive styles, and reusable components
├── script.js    # Placeholder for next week's JavaScript
└── README.md    # Project information and setup instructions
```

## Features

- Three Kanban columns: To Do, In Progress, and Done
- Six sample task cards with titles, descriptions, priorities, and due dates
- Consistent reusable `.task-card` component styles
- CSS custom properties for colours and priority labels
- Responsive layout: columns sit side by side on wider screens and stack below 700px
- Accessible form labels and semantic HTML sections
- No inline CSS or external JavaScript dependencies

## Run locally

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html`, or use the Live Server extension in Visual Studio Code.

## Push to GitHub

Run these commands inside the project folder (replace the URL with your own GitHub repository URL):

```bash
git init
git add .
git commit -m "Build responsive static Kanban board"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

If the GitHub repository already has a remote configured, skip the `git remote add origin` command.

## Technologies

- HTML5
- CSS3 (Grid, Flexbox, custom properties, and media queries)
- JavaScript placeholder for future functionality
