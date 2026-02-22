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

## ScreenShots


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/4b91aeaa-a01f-43e8-b950-22f22d562908" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/84c5c394-7499-4c20-a164-bb9c43f12d71" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/5bb606f2-a2f0-431f-ae50-44e0daa945b9" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/4099ff5d-bc31-4d73-b9fa-1be840113059" />




<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/838f14e2-8397-49ba-bd95-37da549d0c70" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/5ba00cd3-8b02-47b1-97dc-776624a92b18" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/e0e40ab4-ba8c-438a-acae-a4ddc9d235f4" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/c12ae171-19ef-4b74-9637-62b2fe3adcf7" />



<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/fe24e17e-73a5-4834-92a5-94683b3087c8" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/791a1def-aaee-462a-b399-9cbfe5e1740c" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/1d245da9-b102-4c8c-9834-e8147468c8ed" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/d9a8165a-e26b-420d-bfea-86d3ad13d7e9" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/a043b3d5-ed50-4fbf-9b86-88ed5813386f" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/3f6535f6-20c2-4183-b2ed-590a3b9356df" />



<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/e64aab21-8e1b-4caa-b48e-7e82c4cc0d36" />


<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/982c13e5-d4ac-4473-90e2-8c1a7bdeac68" />

<img width="1916" height="1046" alt="image" src="https://github.com/user-attachments/assets/42043cda-6040-4f86-b6c6-6b4af4871325" />
