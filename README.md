# NexTask

A modern, free task management desktop application built with Electron and React. No premium plans, no locked features.

## Features

- **100% Free** - No upgrades, no premium tiers
- **Purple theme** - Clean purple accent by default
- **Local-first storage** - Data stored on your machine by default
- **Optional MongoDB sync** - Add your own MongoDB URI to sync across devices
- **Custom storage path** - Choose where to store your data (Electron)
- **Theme customization** - Light, dark, lavender, slate
- **Task management** - Projects, sub-tasks, priority, dates, reminders
- **Auth** - Sign up / sign in via local server

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (optional, for sync)

### Install

```bash
npm install
```

### Run

**Development (app + auth server):**
```bash
npm run dev
```

This starts:
- Vite dev server (frontend) on http://localhost:5173
- Auth server on http://localhost:3001
- Electron app

**Auth server only:**
```bash
npm run server
```

**Production build:**
```bash
npm run build
npm run start
```

## Data Storage

- **Default:** Tasks are stored locally (Electron: `userData/nextask-data`, Web: localStorage)
- **Custom path:** Set in Settings → Backups (Electron only)
- **MongoDB sync:** Add your MongoDB URI in Settings → Backups to sync local data with your database. Tasks are stored locally; sync merges local + remote.

## Project Structure

```
NexTask/
├── electron/        # Electron main process
├── server/          # Express auth + sync API
├── src/
│   ├── components/  # React components
│   ├── contexts/    # Auth, Storage, Theme
│   └── pages/       # Login, Signup, Main
└── public/
```
