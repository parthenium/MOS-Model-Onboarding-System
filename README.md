# Model Onboarding System

This repository contains both the **backend (Flask + PostgreSQL)** and **frontend (React)** components of the Model Onboarding System. Follow the instructions below to set up the project locally.

---

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/parthenium/MOS-Model-Onboarding-System.git
```

---

### 2. Setup the Backend

Navigate to the backend directory:

```bash
cd backend
```

#### a) Initialize the Database Script

Uncomment the **last two lines** in `init_db.py`.

#### b) Create a PostgreSQL Database

1. Open **pgAdmin**.
2. Create a **new database** with any name.
3. Copy the database name for later use.

#### c) Create Environment Variables

Create a `.env` file inside the `backend` directory and add the following environment variables:

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:port/database_name_you_copied

# Development settings
FLASK_ENV=development
FLASK_DEBUG=True
```

> ⚠️ Replace `yourpassword`, `port`, and `database_name_you_copied` with your actual PostgreSQL details.

Good catch 👍 — here’s the corrected and platform-complete version of that section in your `README.md`:

---

### d) Create and Activate a Virtual Environment

#### **For Windows:**

```bash
python -m venv venv
venv\Scripts\activate
```

#### **For Linux / macOS:**

```bash
python -m venv venv
source venv/bin/activate
```


#### e) Install Dependencies

```bash
pip install -r requirements.txt
```

#### f) Initialize the Database

Run the following command **inside the virtual environment**:

```bash
python init_db.py
```

#### g) Re-comment the Lines

After initialization, **comment out** the same two lines you uncommented in step (a).

#### h) Run the Backend Server

```bash
python app.py
```

This should start the **backend server** on port **5000** in development mode.

---

### 3. Setup the Frontend

Open a **new terminal** and navigate to the frontend directory:

```bash
cd testlabmodels
```

#### a) Install Dependencies

```bash
npm install
```

#### b) Start the Frontend

```bash
npm start
```

This should start the **frontend** on port **3000**.

---

## 🚀 Summary

| Component        | Command         | Port |
| ---------------- | --------------- | ---- |
| Backend (Flask)  | `python app.py` | 5000 |
| Frontend (React) | `npm start`     | 3000 |

---
