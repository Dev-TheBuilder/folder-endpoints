# Frontend Local Setup

## Requirements

- Node.js 26.14.0
- npm 11.21.3

## Install and run

Open a terminal at the repository root, where `frontend` and `backend`
are side by side. Run `cd frontend` if you aren't already in that folder.

### Windows PowerShell

```powershell
npm.cmd ci
npm.cmd run dev
```

### macOS, Linux, or Git Bash

```bash
npm ci
npm run dev
```

Open the Local URL Vite prints, usually `http://localhost:5173/`.

To type-check and create a production build in `dist/`, run
`npm.cmd run build` in PowerShell or `npm run build` in Bash.
