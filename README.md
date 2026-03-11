## Students Table – Full Stack Assignment (Frontend + Optional Backend)

This project implements the **Students Table** assignment using:

- **Frontend**: React (Vite) with an in-memory data model (with an option to call the API).
- **Optional Backend (bonus)**: NestJS + MySQL in the `backend` folder.

### Features

- **Students list**
  - Columns: **Name, Email, Age, Actions (Edit/Delete)**
  - Simulated loading state when the page first loads.
- **Add / Edit Student**
  - All fields are **required**.
  - Email is validated with a basic **email format** check.
  - Edit mode shows the form with **pre-filled data**.
- **Delete Student**
  - Uses a **confirmation dialog** (`window.confirm`) before removing the record.
- **Search & Filter**
  - Search by **name, email, or age**.
  - The table shows only the filtered rows.
- **Excel download**
  - **Download All** – exports all students.
  - **Download Filtered** – exports only the currently filtered rows.
  - Exports to `.xlsx` using `xlsx` + `file-saver`.

By default, all CRUD operations run entirely in the browser using React state, so the frontend can work **without any backend**.

### Running the project locally

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

### Building for production

```bash
npm run build
npm run preview
```

### Deploying (Vercel / Netlify)

You can choose either platform; the steps are very similar.

#### 1. Push to GitHub

1. Create a new GitHub repository.
2. In this folder, run:

   ```bash
   git init
   git add .
   git commit -m "Students table frontend assignment"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```

3. Use that GitHub URL as your **submission repository link**.

#### 2. Deploy to Vercel (example)

1. Go to [`https://vercel.com`](https://vercel.com) and log in.
2. Click **“New Project” → “Import Git Repository”** and select your repo.
3. Framework preset: **Vite** (or automatically detected).
4. Build command: `npm run build`
5. Output directory: `dist`
6. Click **Deploy** and copy the final **live URL** for submission.

#### 3. Deploy to Netlify (alternative)

1. Go to [`https://app.netlify.com`](https://app.netlify.com) and log in.
2. Click **“Add new site” → “Import an existing project”**.
3. Select your GitHub repo.
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Deploy and copy the **live site URL**.

### Optional Backend Bonus (NestJS + MySQL)

An opinionated backend implementation is included in the `backend` folder using **NestJS + TypeORM + MySQL**.

#### Backend features

- `Student` entity with fields: `id`, `name`, `email` (unique), `age`.
- DTO validation using `class-validator`.
- CRUD REST endpoints:
  - `POST /students` – create a student.
  - `GET /students` – list all students.
  - `GET /students/:id` – get a single student.
  - `PATCH /students/:id` – update a student.
  - `DELETE /students/:id` – delete a student.
- CORS enabled so the React app can talk to this API from `http://localhost:5173` or from a deployed frontend.

#### Backend environment and setup

1. Create a MySQL database named `student_db` (you already created this):

   ```sql
   CREATE DATABASE student_db;
   ```

2. In `backend/`, copy and adjust the environment file:

   ```bash
   cd backend
   copy .env.example .env   # or create .env manually on non-Windows
   ```

   Update the values inside `.env` if your local MySQL credentials differ:

   - `DB_HOST`
   - `DB_PORT`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `DB_NAME`
   - `PORT` (defaults to 3000)

3. Install and run the backend:

   ```bash
   npm install
   npm run start:dev
   ```

   The API will be available at `http://localhost:3000`.

> Note: The frontend currently uses in-memory state only. If you want to hook it up to this backend, you can replace the local state operations with `fetch`/`axios` calls to the endpoints above.

#### Submission summary

- **Frontend GitHub repo URL**
- **Frontend live URL (Vercel/Netlify)**
- **Backend GitHub repo URL** (this same repo or separate, if you include the NestJS bonus)

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
