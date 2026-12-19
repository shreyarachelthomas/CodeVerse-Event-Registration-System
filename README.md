# CodeVerse – Event Registration System

## About the Project

CodeVerse is a full-stack web-based Event Registration System developed to simplify event exploration and participant registration.

The platform allows participants to create accounts, log in, explore available technology events, register for events, and view their registration history. It also provides an administrator dashboard to view and monitor participant registrations.

## Features

- Participant account registration and login
- Secure password hashing
- JWT-based authentication
- Browse available events
- Online event registration
- Duplicate registration prevention
- View personal event registrations
- Separate administrator login
- Protected administrator dashboard
- View participant registration details

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- REST API
- JWT
- bcryptjs

**Database**
- MySQL

**Development Tools**
- Visual Studio Code
- MySQL Workbench
- Git and GitHub
- npm

## Project Structure

```text
CodeVerse/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── middleware/
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   └── .env.example
├── database/
│   └── CodeVerse.sql
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CodeVerse.git
cd CodeVerse
```

### 2. Database Setup

1. Open MySQL Workbench.
2. Open the SQL file inside the database folder.
3. Execute the SQL script.
4. Verify that the CodeVerse database and its tables have been created.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure your local MySQL credentials, administrator credentials, and JWT secret.

Start the backend:

```bash
npm start
```

The backend runs on port 5000 by default.

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite.

## Security

- Passwords are hashed using bcryptjs.
- Authentication uses JSON Web Tokens (JWT).
- Administrator routes are protected.
- Environment variables and private credentials should not be committed to GitHub.

## Project Objective

The objective of CodeVerse is to provide a convenient and organised platform for managing college event registrations through a full-stack web application.

## Author

Developed as an academic full-stack development project.
