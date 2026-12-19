# Personal Expense Tracker — Project Plan (Phase 1)

A simple, beginner-friendly full-stack web application for tracking personal expenses.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas (via Mongoose)

## Current Status: Phase 1 (Planning & Initial Setup)

This phase sets up the folder structure, initial configuration files, and dependencies only. Application features (expense CRUD, categories, filtering, charts, etc.) will be built in upcoming phases.

## Planned Phases

1. **Phase 1 (Current):** Project planning, folder structure, initial config, and dependency setup.
2. **Phase 2:** Connect backend to MongoDB Atlas and create the Expense model and REST API routes (`GET`, `POST`, `PUT`, `DELETE`).
3. **Phase 3:** Build the frontend UI (add/edit/delete expenses, expense list, and basic summary).
4. **Phase 4:** Add helpful polish (categories, filtering, validation, error states, and responsive layout).

## Running the Project Locally

### 1. Start the Backend

```bash
cd expense-tracker/backend
cp .env.example .env
# Add your MongoDB Atlas connection string to .env in Phase 2
npm run dev
```

The backend runs at `http://localhost:5001`. Check `http://localhost:5001/api/health` to confirm it is running.

### 2. Start the Frontend

In a second terminal window:

```bash
cd expense-tracker/frontend
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.
