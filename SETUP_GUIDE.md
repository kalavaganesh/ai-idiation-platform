# AI Ideation Platform Setup Guide

This guide will help you set up and run the AI Ideation Platform project.

## Prerequisites

- Node.js (v18+ recommended, v24.5.0 requires special configuration)
- MongoDB (local installation or cloud service)
- Google Gemini API Key (for AI features)

## Project Structure

The project consists of two main parts:

1. **Backend**: Express.js API server with MongoDB database
2. **Frontend**: React application with Material UI

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-idiation-platform
```

### 2. Install Dependencies

Run the following command to install all dependencies for the root project, backend, and frontend:

```bash
npm run install:all
```

If you encounter dependency issues, try installing with legacy peer deps:

```bash
npm run install:all --legacy-peer-deps
```

### 3. Configure Environment Variables

#### Backend Configuration

1. Copy the example environment file:
   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `backend/.env` and update the following variables:
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure secret key for JWT tokens
   - `CLIENT_URL`: URL of the frontend application

#### Frontend Configuration

1. Copy the example environment file:
   ```bash
   cp frontend/.env.example frontend/.env
   ```

2. Edit `frontend/.env` and update:
   - `REACT_APP_API_URL`: URL of the backend API (default: http://localhost:3000/api/v1)

### 4. Clean Up Frontend Structure (Important!)

The frontend directory has a mixed structure with both React and vanilla JS files. Follow these steps to clean up:

1. Run the cleanup script:
   ```bash
   cd frontend
   chmod +x cleanup.sh
   ./cleanup.sh
   ```

   Or manually remove these files:
   ```bash
   cd frontend
   rm -f index.html app.js styles.css
   rm -rf frontend
   ```

2. See `frontend/FRONTEND_STRUCTURE.md` for more details on the frontend structure.

## Running the Application

### Development Mode

To run both backend and frontend in development mode:

```bash
npm run dev
```

### Run Backend Only

```bash
npm run dev:backend
```

### Run Frontend Only

```bash
npm run dev:frontend
```

## Accessing the Application

- Backend API: http://localhost:3000
- Frontend: http://localhost:3001

## Troubleshooting

### Node.js v24.5.0 Issues

If you're using Node.js v24.5.0, you might encounter an error with fsevents:

```
TypeError: fsevents.watch is not a function
```

This is fixed by:
1. Using the CRACO configuration (already set up)
2. The `.npmrc` file with `fsevents=false` (already set up)

See `frontend/fsevents_fix.md` for more details.

### MongoDB Connection Issues

If you have trouble connecting to MongoDB:

1. Ensure MongoDB is running:
   ```bash
   mongod --version
   ```

2. Check your connection string in `backend/.env`

3. Try using a local MongoDB instance:
   ```
   MONGO_URI=mongodb://localhost:27017/ai-idiation-platform
   ```

## API Documentation

See the README.md file for API endpoint documentation.

## Additional Notes

- The backend uses Gemini AI for generating ideas and content
- Authentication is implemented using JWT tokens
- The frontend uses React Router for navigation
- Material UI is used for the frontend UI components