# 📚 Library Management System

A full-stack Library Management System built for **Project 3 — Team 2, G10**.
Users can register, browse and search books, borrow and return them. Admins can
manage the book catalog (with cover images), and view a live dashboard with
library statistics.

Built with **Angular** (frontend) + **Node.js / Express / MongoDB** (backend).

---

## ✨ Features

- 🔐 **Authentication** — Register / Login with JWT, roles (`user` / `admin`)
- 📖 **Browse & Search** books by title or author, with **pagination**
- 🖼️ **Book cover images** — upload, preview, and display for every book
- 🔄 **Borrow / Return** flow with availability tracking
- 🧑‍💼 **Admin CRUD** — add, edit, delete books (with image upload)
- 📊 **Admin Dashboard** — total books, users, active borrowings, most
  borrowed books, copies availability, and recent activity
- 🎨 Clean, modern, responsive UI

---

## 🗂️ Project Structure

```
Final project/
├── library-backend/          # Node.js + Express + MongoDB API
│   ├── config/db.js
│   ├── controllers/          # auth, book, borrow, admin (dashboard)
│   ├── middleware/           # auth (JWT), upload (multer)
│   ├── models/               # User, Book, Borrowing
│   ├── routes/                # authRoutes, bookRoutes, borrowRoutes,
│   │                            returnRoutes, adminRoutes
│   ├── uploads/books/        # uploaded cover images (created at runtime)
│   ├── server.js
│   └── package.json
│
└── library-frontend/          # Angular app
    └── src/app/
        ├── core/
        │   ├── guards/        # auth.guard, admin.guard
        │   ├── interceptors/  # auth.interceptor (adds JWT header)
        │   ├── models/        # Book, User, Borrowing, DashboardStats
        │   └── services/      # auth, book, borrow, admin
        └── pages/
            ├── login/
            ├── register/
            ├── books/          # browse + search + pagination
            ├── book-details/   # view + borrow
            ├── my-books/       # borrowed books + return
            ├── admin-books/    # admin CRUD + image upload + pagination
            └── dashboard/      # admin stats dashboard
```

---

## ⚙️ Requirements

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) — local install or a free
  [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster
- [Angular CLI](https://angular.dev/tools/cli) (`npm install -g @angular/cli`)

---

## 🚀 Getting Started

### 1. Backend setup

```bash
cd library-backend
npm install
```

Create a `.env` file inside `library-backend/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_db
JWT_SECRET=replace_this_with_a_long_random_secret
```

> If you're using MongoDB Atlas, replace `MONGO_URI` with your connection
> string, e.g. `mongodb+srv://<user>:<password>@cluster0.mongodb.net/library_db`.

Run the backend:

```bash
npm run dev      # with nodemon (auto-restarts on changes)
# or
npm start
```

The API runs at `http://localhost:5000`. Uploaded book cover images are
served from `http://localhost:5000/uploads/books/...`.

### 2. Frontend setup

```bash
cd library-frontend
npm install
ng serve
```

The app runs at `http://localhost:4200` and talks to the backend via
`src/environments/environment.ts` (`apiUrl: 'http://localhost:5000'`).

### 3. Create an admin user

Everyone who registers gets the `user` role by default. To test the admin
features (Dashboard, Admin Books), register a normal account first, then
promote it to admin directly in MongoDB:

```js
// in mongosh, or MongoDB Compass
use library_db
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

Log out and back in afterwards so the app picks up the new role.

---

## 🔌 API Reference

| Method | Endpoint             | Auth        | Description                          |
|--------|-----------------------|-------------|---------------------------------------|
| POST   | `/auth/register`      | Public      | Register a new user                   |
| POST   | `/auth/login`          | Public      | Login, returns JWT                    |
| GET    | `/books?search=&page=&limit=` | Public | List books (search + pagination) |
| GET    | `/books/:id`           | Public      | Get one book                          |
| POST   | `/books`               | Admin       | Create book (multipart, field `image`)|
| PUT    | `/books/:id`           | Admin       | Update book (multipart, field `image`)|
| DELETE | `/books/:id`           | Admin       | Delete book                           |
| POST   | `/borrow/:bookId`      | User        | Borrow a book                         |
| GET    | `/borrow/my-books`     | User        | List my borrowings                    |
| POST   | `/return/:borrowId`    | User        | Return a borrowed book                |
| GET    | `/admin/stats`         | Admin       | Dashboard statistics                  |

All protected routes require an `Authorization: Bearer <token>` header
(handled automatically by the frontend's `auth.interceptor.ts`).

### Uploading a book cover

`POST /books` and `PUT /books/:id` accept `multipart/form-data` with fields:

```
title, author, description, totalCopies, image (file, optional)
```

Images are stored under `library-backend/uploads/books/` and served
statically at `/uploads/books/<filename>`.

---

## 🖥️ Pages

| Page          | Route            | Access       |
|---------------|-------------------|--------------|
| Books         | `/books`           | Public       |
| Book Details  | `/books/:id`       | Public       |
| Login         | `/login`           | Public       |
| Register      | `/register`        | Public       |
| My Books      | `/my-books`        | Logged in    |
| Dashboard     | `/dashboard`        | Admin only   |
| Admin Books   | `/admin-books`      | Admin only   |

---

## 🛠️ Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Multer
**Frontend:** Angular (standalone components), RxJS, Reactive Forms

---

## 👥 Team

Project 3: Library Management — Team 2, G10
