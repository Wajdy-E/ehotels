# eHotels Web Application

Full-stack app: **Flask** API (SQLite) and **React** (Create React App) frontend.

## Prerequisites

Install these on your machine before continuing.

| Tool | Suggested version | Notes |
|------|-------------------|--------|
| **Python** | 3.10 or newer | Required for the Flask API |
| **Node.js** | 18 LTS or newer | Required for the React frontend and `npm` |
| **Git** | Any recent version | For cloning the repository |

Verify installations:

```powershell
python --version
node --version
npm --version
```

---

## Configure the environment (step by step)

### 1. Get the project code

```powershell
cd "C:\path\to\Web Application"
```

(Use your actual folder path if you cloned or copied the project elsewhere.)

### 2. Backend (Flask API)

The API must be run with the working directory set to `backend` so Python can resolve the `api` package.

1. Open a terminal and go to the backend folder:

   ```powershell
   cd backend
   ```

2. Create a virtual environment (recommended):

   ```powershell
   python -m venv venv
   ```

3. Activate the virtual environment:

   - **PowerShell:**

     ```powershell
     .\venv\Scripts\Activate.ps1
     ```

   - **Command Prompt:**

     ```cmd
     venv\Scripts\activate.bat
     ```

4. Install Python dependencies:

   ```powershell
   pip install -r requirements.txt
   ```

5. Start the API server:

   ```powershell
   python app.py
   ```

   The API listens on **http://127.0.0.1:5000** (debug mode).  
   Root URL `http://127.0.0.1:5000/` returns a short JSON description; API routes are under **`/api`**.

Keep this terminal open while you develop.

### 3. Frontend (React)

Use a **second** terminal for the UI.

1. From the project root, go to the frontend folder:

   ```powershell
   cd frontend
   ```

2. Install dependencies:

   ```powershell
   npm install
   ```

3. **Optional — API base URL**  
   In development, the app calls **`http://127.0.0.1:5000`** by default. To override (e.g. different host or port), create `frontend\.env` in the `frontend` directory:

   ```env
   REACT_APP_API_URL=http://127.0.0.1:5000
   ```

   Remove a trailing slash from the URL. Restart `npm start` after changing `.env`.

4. Start the development server:

   ```powershell
   npm start
   ```

   The browser should open **http://localhost:3000**.

### 4. Quick checklist

| Step | Action |
|------|--------|
| 1 | Backend: `cd backend` → venv → `pip install -r requirements.txt` → `python app.py` |
| 2 | Frontend: `cd frontend` → `npm install` → `npm start` |
| 3 | Open **http://localhost:3000** while the API is running on port **5000** |

---

## Environment variables reference

| Variable | Where | Purpose |
|----------|--------|--------|
| `EHOTELS_SQLITE_PATH` | Backend (shell / process env) | Full path to the SQLite database file |
| `REACT_APP_API_URL` | Frontend (`.env` in `frontend/`) | Base URL for API requests (no trailing slash) |

---

## Project layout

```
Web Application/
├── backend/           # Flask app, SQLite schema, requirements.txt
│   ├── app.py         # Entry point (port 5000)
│   ├── api/
│   └── schema_sqlite.sql
├── frontend/          # React app (port 3000)
│   ├── src/
│   └── package.json
└── README.md
```

---

## Troubleshooting

- **Frontend cannot reach the API**  
  Ensure `python app.py` is running in `backend` and nothing else is using port 5000. Try `REACT_APP_API_URL=http://127.0.0.1:5000` in `frontend/.env`.

- **`ModuleNotFoundError: No module named 'api'`**  
  Run `python app.py` from inside the `backend` directory, not the repository root.

- **PowerShell script execution (venv activate)**  
  If activation fails, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or use `activate.bat` from Command Prompt.

For Create React App–specific scripts (`npm test`, `npm run build`), see [frontend/README.md](frontend/README.md).
