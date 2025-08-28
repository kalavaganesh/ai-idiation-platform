#!/bin/bash

# Cleanup script for frontend directory structure

echo "Starting frontend cleanup..."

# Remove the root index.html (we'll use the one in public/)
if [ -f index.html ]; then
  echo "Removing conflicting index.html from root directory"
  rm index.html
fi

# Remove the vanilla JS app.js (we'll use the React App.js)
if [ -f app.js ]; then
  echo "Removing conflicting app.js from root directory"
  rm app.js
fi

# Remove any styles.css in the root (React uses CSS modules or in src/)
if [ -f styles.css ]; then
  echo "Removing styles.css from root directory"
  rm styles.css
fi

# Remove the nested frontend directory if it exists
if [ -d frontend ]; then
  echo "Removing nested frontend directory"
  rm -rf frontend
fi

echo "Cleanup complete!"
echo "The frontend is now configured to use the React application in the src/ directory."