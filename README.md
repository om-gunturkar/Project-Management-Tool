# FocusFlow

A project management tool for planning tasks alone or with a team. Built with the MERN stack.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Kanban board:** drag tasks between To Do, In Progress and Done
- **Projects:** group tasks, track progress and invite people by email
- **Team work:** assign tasks to members, with separate rights for owners and members
- **Calendar:** see and add tasks by due date
- **Subtasks, priorities, filters and search**
- **Settings:** profile photo, light and dark mode, task defaults, CSV export, log out of all devices, delete account
- **Demo account:** try the app in one click, without signing up

| Board | Calendar |
|---|---|
| ![Board](docs/screenshots/board.png) | ![Calendar](docs/screenshots/calendar.png) |

| Project page | Dark mode |
|---|---|
| ![Project](docs/screenshots/project.png) | ![Dark mode](docs/screenshots/board-dark.png) |

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router
- **Backend:** Node.js, Express 5, MongoDB with Mongoose, JSON Web Tokens
- **Tests:** Node's built-in test runner

## Run it on your computer

You need Node.js 22 or newer and a MongoDB database, such as a free Atlas cluster.

**Backend**

```bash
cd backend
npm install
npm run dev
```

Before starting it, copy `.env.example` to `.env` and fill in your values.

| Variable | Needed | What it is |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random text that signs logins |
| `PORT` | No | Defaults to 4000 |
| `FRONTEND_URL` | When live | Address of the live frontend. Separate several with commas |

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` to the backend's address if it isn't `http://localhost:4000`.

## Run the tests

```bash
cd backend
npm test
```

The first run downloads a temporary MongoDB, so it takes longer. The tests never touch your real database.

## Security

- Passwords are hashed with bcrypt
- Repeated failed logins are blocked for 15 minutes
- Only the app's own sites can call the API from a browser
- Every task and project request checks that the user has access
