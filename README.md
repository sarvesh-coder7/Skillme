# Taskflow — Kanban Board (Week 4)

A responsive Kanban board built with HTML, CSS, and vanilla JavaScript. This update builds on Week 3 and adds native HTML drag-and-drop, clear drop-zone feedback, keyboard-accessible move controls, responsive layout refinements, and deployment guidance.

## Week 4 features

- Drag task cards between To Do, In Progress, and Done using the native HTML Drag and Drop API.
- Highlight the target column while a card is dragged over it.
- Keep the Week 2 arrow buttons so tasks can also be moved using a keyboard.
- Save every task change in `localStorage`, including drag-and-drop moves.
- Keep Week 3 task creation, delete confirmation, search, priority filtering, and JSONPlaceholder starter-task import.
- Stack the columns on narrow screens and keep the controls usable at 375px and smaller.
- Show an overall completion progress bar.
- Highlight unfinished tasks whose optional due date has passed.

## Project files

```text
Skillme-main/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run locally

1. Open the project folder in Visual Studio Code.
2. Start `index.html` with the Live Server extension.
3. Drag a card to another column. The target column should highlight while you drag.
4. Move a task using the arrow buttons to test the keyboard-friendly alternative.
5. Refresh the page and confirm that the new task status is still saved.
6. Add a task with a due date in the past to see the overdue warning.
7. Resize the browser to a phone-sized width (375px) and check the stacked layout.

> The board uses browser `localStorage`, so saved tasks stay in the same browser on the same device. Starter-task import requires an internet connection.

## Deploy with GitHub Pages

1. Push these files to the `main` branch of your GitHub repository.
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select **main** and **/(root)**, then click **Save**.
5. Wait for GitHub Pages to publish the site. The URL is usually `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`.
6. Open the published URL on both desktop and a phone-sized screen.

## Alternative: deploy with Netlify

1. Sign in to Netlify and choose **Add new site → Import an existing project**.
2. Connect your GitHub account and select this repository.
3. Leave the build command empty and set the publish directory to the repository root (`.`).
4. Deploy the site and open the generated URL.

You can also use Netlify's manual deploy by dragging the project folder (containing `index.html`, `style.css`, and `script.js`) into the Netlify deploy area.

## Screenshots and live demo

Add your own project screenshots or GIF here after testing:

- `![Desktop board](screenshots/desktop-board.png)`
- `![Mobile board](screenshots/mobile-board.png)`

**Live demo:** Add your GitHub Pages or Netlify URL here after deployment.

## GitHub update

Replace the previous project files in the existing repository. Keep the `.git` folder so the repository history and remote remain connected.

```bash
git add .
git commit -m "Week 4: Add drag and drop and polish the board"
git push
```

## Technologies

- HTML5 and native HTML Drag and Drop API
- CSS Grid, Flexbox, media queries, and focus-visible states
- Vanilla JavaScript, event delegation, and `data-*` attributes
- Browser `localStorage`
- JSONPlaceholder public API
