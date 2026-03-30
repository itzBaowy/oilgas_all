# Frontend Project Setup and Usage Guide

This document provides instructions on how to set up and run the frontend project built with React and Vite.

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v16 or higher) - [Download Node.js](https://nodejs.org/)
- **npm** (Node Package Manager) - Comes with Node.js

## Installation

1. Clone the repository to your local machine:
   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```bash
   cd FrontEnd
   ```

3. Install the project dependencies:
   ```bash
   npm install
   ```

## Environment Variables

Create a `.env` file in the root directory of the project and configure the following environment variables:

```env
VITE_BASE_URL=<your-api-base-url>
```

Replace `<your-api-base-url>` with the base URL of your backend API.

## Running the Project

### Development Mode

To start the development server with hot module replacement (HMR):
```bash
npm run dev
```

The application will be available at `http://localhost:5173` by default.

### Production Build

To create an optimized production build:
```bash
npm run build
```

The build files will be generated in the `dist` folder.

### Preview Production Build

To preview the production build locally:
```bash
npm run preview
```

## Project Structure

The project follows the structure below:

```
public/         # Static assets
src/            # Source code
  api/          # API configurations
  components/   # Reusable components
  hooks/        # Custom React hooks
  layouts/      # Layout components
  pages/        # Application pages
  routes/       # Route definitions
  services/     # Service layer for API calls
  store/        # State management
  utils/        # Utility functions
```

## Linting and Formatting

To check for linting errors:
```bash
npm run lint
```

To fix linting errors automatically:
```bash
npm run lint:fix
```

## Additional Notes

- Ensure that the backend API is running and accessible at the URL specified in the `VITE_BASE_URL` environment variable.
- For any issues, refer to the project documentation or contact the development team.
