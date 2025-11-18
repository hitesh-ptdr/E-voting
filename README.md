E-Vote — Starter Project
========================
This archive contains a starter e-voting project with a Flask backend (MySQL) and a React frontend (Vite).

Quickstart (dev):
- Backend:
  * cd backend
  * python -m venv venv
  * source venv/bin/activate   (Windows: venv\Scripts\activate)
  * pip install -r requirements.txt
  * ensure MySQL running and create DB named 'evote' (or set DB_NAME)
  * python app.py

- Frontend:
  * cd frontend
  * npm install
  * copy .env.example to .env
  * npm run dev

Notes:
- This is a development scaffold. Do not use as-is in production.
- For production: use HTTPS, httpOnly cookies for tokens, add input validation, migrations, and hardening.
