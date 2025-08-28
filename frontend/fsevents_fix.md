# Fixing fsevents.watch Error in Node.js v24.5.0

## Problem

When running the frontend development server with Node.js v24.5.0, the following error occurs:

```
TypeError: fsevents.watch is not a function
```

This is a compatibility issue between the newer Node.js v24.5.0 and the fsevents package used by webpack-dev-server's chokidar module.

## Solution

We've implemented several changes to fix this issue:

1. Updated React and related dependencies to versions compatible with each other:
   - React and React DOM downgraded from v19.1.1 to v18.2.0
   - MUI Material downgraded from v7.3.1 to v5.15.5
   - React Router DOM downgraded from v7.8.2 to v6.22.0
   - React Chart.js downgraded from v5.3.0 to v4.3.0

2. Added CRACO (Create React App Configuration Override) to customize webpack configuration:
   - Installed @craco/craco as a dev dependency
   - Created craco.config.js to override webpack settings
   - Updated package.json scripts to use CRACO instead of react-scripts

3. Configured webpack to use polling instead of fsevents:
   - Added watchOptions with polling enabled
   - Disabled fs, path, and os modules in webpack

## How to Use

Run the frontend development server as usual:

```bash
npm run dev
```

or

```bash
npm start
```

## Alternative Solutions

If the current solution doesn't work, you can try:

1. Downgrading Node.js to v18 LTS or v20 LTS
2. Using a different package manager like Yarn
3. Running the application in a Docker container with a compatible Node.js version

## References

- [Node.js v24 Compatibility Issues](https://github.com/nodejs/node/issues/49455)
- [CRACO Documentation](https://craco.js.org/docs/getting-started/)