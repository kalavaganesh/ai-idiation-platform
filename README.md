# AI Idiation Platform

A platform with separate backend and frontend directories.

## Project Structure

- `backend/`: Contains all backend code (Express.js server)
  - `config/`: Configuration files for database, environment variables
  - `controllers/`: Request handlers for routes
  - `middleware/`: Custom middleware functions
  - `models/`: Mongoose models for database schemas
  - `routes/`: API route definitions
  - `services/`: Business logic layer
  - `utils/`: Utility functions and helpers
- `frontend/`: Contains all frontend code (HTML, CSS, JS)

## Installation

To install all dependencies for the project, run:

```bash
npm run install:all
```

This will install dependencies for the root project, backend, and frontend.

## Running the Application

### Start Backend Only

```bash
npm run start:backend
```

The backend will run on http://localhost:3000

### Start Frontend Only

```bash
npm run start:frontend
```

The frontend will be served on http://localhost:8080 (in development mode)

### Development Mode (Both Backend and Frontend)

To run both backend and frontend concurrently in development mode:

```bash
npm run dev
```

## Scripts

- `npm start`: Starts the backend server
- `npm run start:backend`: Starts the backend server
- `npm run start:frontend`: Starts the frontend server
- `npm run dev`: Runs both backend and frontend in development mode
- `npm run dev:backend`: Runs backend in development mode with nodemon
- `npm run dev:frontend`: Runs frontend in development mode with live-server
- `npm run install:all`: Installs all dependencies for root, backend, and frontend

## API Documentation

### Authentication Endpoints

- `POST /api/v1/auth/register` - Register a new user
  - Request body: `{ name, email, password, role }`
  - Returns: User data with JWT token

- `POST /api/v1/auth/login` - Login user
  - Request body: `{ email, password }`
  - Returns: JWT token

- `GET /api/v1/auth/logout` - Logout user
  - Requires: Authentication
  - Returns: Success message

- `GET /api/v1/auth/me` - Get current logged in user
  - Requires: Authentication
  - Returns: User data

### User Management Endpoints

- `GET /api/v1/users` - Get all users
  - Requires: Authentication, Admin role
  - Returns: Array of users

- `GET /api/v1/users/:id` - Get single user
  - Requires: Authentication, Admin role
  - Returns: User data

- `POST /api/v1/users` - Create new user
  - Requires: Authentication, Admin role
  - Request body: `{ name, email, password, role }`
  - Returns: Created user data

- `PUT /api/v1/users/:id` - Update user
  - Requires: Authentication, Admin role
  - Request body: User fields to update
  - Returns: Updated user data

- `DELETE /api/v1/users/:id` - Delete user
  - Requires: Authentication, Admin role
  - Returns: Empty object