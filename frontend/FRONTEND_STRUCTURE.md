# Frontend Structure Documentation

## Current Issues

The frontend directory currently has a mixed structure with two different application types:

1. A React application in the `src/` directory
2. A simple vanilla JavaScript application in the root directory

This dual structure causes confusion and can lead to build errors.

## Recommended Structure

The recommended structure is to use the React application in the `src/` directory, which is the standard for Create React App projects.

## Files to Remove

The following files in the frontend root directory should be removed as they conflict with the React application:

- `index.html` - Conflicts with `public/index.html` used by React
- `app.js` - Conflicts with `src/App.js` used by React
- `styles.css` - Conflicts with CSS in the React application
- `frontend/` directory - Redundant nested directory that duplicates code

## How to Clean Up

You can run the provided cleanup script:

```bash
cd frontend
chmod +x cleanup.sh
./cleanup.sh
```

Or manually remove the conflicting files:

```bash
cd frontend
rm -f index.html app.js styles.css
rm -rf frontend
```

## Configuration Changes Made

The following configuration changes have been made to support the React application:

1. Updated `package.json` main entry point from `app.js` to `src/index.js`
2. Updated MUI Icons Material version to match MUI Material version (5.15.5)
3. Added CRACO configuration for webpack to handle fsevents issues with Node.js v24.5.0
4. Added `.npmrc` with `fsevents=false` and `legacy-peer-deps=true` settings

## Running the Application

After cleanup, you can run the frontend using:

```bash
cd frontend
npm run dev
```

Or from the project root:

```bash
npm run dev:frontend
```