# Attendify

Attendify is a React and Express prototype for a multi-role academic portal focused on QR-assisted attendance and campus workflows. It includes student, faculty, administrator, and Super Admin experiences, with MongoDB-backed authentication and a limited set of persisted records.

> **Prototype status:** QR scanning and attendance capture are not connected end-to-end. Several student and admin sections display sample data or store records only in the current browser. See the project guide for the implemented scope and limitations.

## Documentation

See [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) for the architecture, stack, role-based features, dataflows, workflows, API reference, MongoDB model, configuration, local setup, and current implementation boundaries.

## Quick start

Requirements: Node.js, npm, and MongoDB.

1. Install packages:

   ```powershell
   npm install
   ```

2. Create a root `.env` file with at least:

   ```dotenv
   MONGODB_URI=mongodb://127.0.0.1:27017
   MONGODB_DATABASE=attendify
   JWT_SECRET=replace-with-a-long-random-secret
   ```

3. Start the API and web app:

   ```powershell
   npm run dev
   ```

The web app is served by Vite; its development proxy forwards `/api` requests to the API on `http://localhost:3001`. See the [project guide](./PROJECT_GUIDE.md) for optional settings and available scripts.
