# 🎓 StudentBase — Student Management System (MERN)

A full-stack CRUD application built with **MongoDB, Express, React, Node.js**.

---

## 📁 Project Structure

```
student-management/
├── backend/
│   ├── controllers/
│   │   └── studentController.js   ← All CRUD logic
│   ├── models/
│   │   └── Student.js             ← Mongoose schema
│   ├── routes/
│   │   └── studentRoutes.js       ← Express routes
│   ├── server.js                  ← Entry point
│   ├── .env.example               ← Environment template
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js                 ← Full UI with CRUD
    │   ├── App.css                ← Dark academic theme
    │   ├── api.js                 ← Axios API layer
    │   └── index.js
    └── package.json
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set your MONGO_URI
npm run dev        # Starts on http://localhost:5000
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start          # Starts on http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/students             | Get all students         |
| GET    | /api/students/:id         | Get single student       |
| POST   | /api/students             | Create a student         |
| PUT    | /api/students/:id         | Update a student         |
| DELETE | /api/students/:id         | Delete a student         |
| GET    | /api/students/stats       | Get dashboard statistics |

### Query Parameters (GET /api/students)
| Param      | Example              | Description          |
|------------|----------------------|----------------------|
| search     | ?search=ahmed        | Search name/email/roll|
| department | ?department=Physics  | Filter by department |
| year       | ?year=2              | Filter by year       |
| sortBy     | ?sortBy=gpa          | Sort field           |
| order      | ?order=asc           | asc or desc          |

---

## 📦 Student Schema

```js
{
  name:         String  (required)
  email:        String  (required, unique)
  rollNumber:   String  (required, unique)
  department:   Enum    ['Computer Science', 'Mathematics', ...]
  year:         Number  1–5
  gpa:          Number  0.0–4.0
  phone:        String  (optional)
  address:      String  (optional)
  isActive:     Boolean (default: true)
  createdAt:    Date    (auto)
  updatedAt:    Date    (auto)
}
```

---

## ✅ CRUD Features

| Operation | How                      | Backend         |
|-----------|--------------------------|-----------------|
| **Create**| Click "+ Add Student"    | POST /students  |
| **Read**  | Table loads on start     | GET  /students  |
| **Update**| Click ✎ edit icon        | PUT  /students/:id |
| **Delete**| Click ✕ with confirmation| DELETE /students/:id |

---

## 🛠 Tech Stack

| Layer    | Technology          |
|----------|---------------------|
| Database | MongoDB + Mongoose  |
| Backend  | Node.js + Express   |
| Frontend | React 18            |
| HTTP     | Axios               |
| Styling  | Plain CSS (no framework) |
