Backend (Flask)
---------------
Setup (dev):
1. Create a virtualenv: python -m venv venv
2. Activate: source venv/bin/activate   (Windows: venv\Scripts\activate)
3. Install: pip install -r requirements.txt
4. Ensure MySQL is running and create database 'evote' (or set DB_NAME env var).
5. Optionally set env vars:
   DB_USER, DB_PASS, DB_HOST, DB_NAME, JWT_SECRET_KEY
6. Run: python app.py
