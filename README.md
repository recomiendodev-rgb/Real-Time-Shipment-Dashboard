# Real-Time Shipment Dashboard

A full-stack application for tracking shipment statuses in real-time, built with NestJS backend and React frontend.

## Project Structure

```
shipment-dashboard/
├── backend/              # NestJS API server with TypeORM
│   ├── src/
│   │   ├── database/     # Database configuration and migrations
│   │   ├── shipments/    # Shipments module with entities, DTOs, and services
│   │   └── app.module.ts
│   ├── test/             # E2E tests
│   └── package.json
├── frontend/             # React dashboard with Vite
│   ├── src/
│   │   ├── api/          # API client functions
│   │   ├── components/   # React components
│   │   ├── lib/          # Utility libraries (Supabase client)
│   │   └── vite-env.d.ts # TypeScript environment definitions
│   └── package.json
├── package.json          # Root workspace configuration
└── README.md
```

## Features

- **Real-time Status Calculation**: Automatically derives shipment status (Delayed, On Time, In Transit) based on dates
- **Smart Priority Sorting**: Displays shipments by business priority (Delayed → On Time → In Transit → Delivered)
- **Mark as Delivered**: Interactive button to mark shipments as delivered with instant UI updates
- **Optimistic Updates**: UI updates immediately without waiting for server response
- **Row Level Security (RLS)**: Multi-tenant data isolation with user-based access control
- **Auto-refresh**: Automatically detects manual database changes every 30 seconds
- **Clean Dashboard UI**: Modern, responsive interface with visual status indicators
- **User Authentication**: JWT-based authentication with test user simulation
- **Comprehensive Data**: Displays origin, destination, carrier, dates, and timeline information
- **Error Handling**: Graceful error handling with retry functionality and rollback
- **Visual Cues**: Color-coded status badges and icons for better UX

## Tech Stack

### Backend

- **NestJS**: Node.js framework for building efficient APIs
- **TypeORM**: Object-Relational Mapping with PostgreSQL
- **Supabase**: PostgreSQL database hosting with Row Level Security (RLS)
- **TypeScript**: Type-safe development
- **Jest**: Testing framework for unit and E2E tests

### Frontend

- **React 18**: Modern UI library with hooks
- **Vite**: Fast build tool and dev server
- **TypeScript**: Type-safe development with custom environment definitions
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Beautiful icon library
- **Supabase Client**: Real-time database client

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- Yarn (v1.22.0 or higher)
- Supabase account

### 1. Clone and Install Dependencies

```bash
# Install all workspace dependencies using yarn workspaces
yarn install

# Optional: Initialize git repository
git init
git add .
git commit -m "Initial commit: Shipment Dashboard setup"
```

### 2. Database Setup

1. Create a new project on [Supabase](https://supabase.com)
2. Get your database connection details from Supabase Settings → Database
3. The database schema and sample data will be automatically created via TypeORM migrations

### 3. Environment Configuration

#### Backend Configuration

1. Create the backend environment file:

   ```bash
   cd backend
   cp .env.example .env  # If .env.example exists, or create .env manually
   ```

2. Update `backend/.env` with your Supabase credentials:

   ```env
   # Database URL for TypeORM (get this from Supabase Settings -> Database)
   DATABASE_URL=YOUR_SUPABASE_POSTGRES_DATABASE_URL
   NODE_ENV=development
   PORT=3000
   FRONTEND_URL==http://localhost:5173
   
   # Supabase Configuration (for RLS and admin operations)
   SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
   SUPABASE_ANON_KEY=YOU_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
   ```

#### Frontend Configuration

1. Create the frontend environment file:

   ```bash
   cd frontend
   cp .env.example .env  # If .env.example exists, or create .env manually
   ```

2. Update `frontend/.env` with your configuration:

   ```env
   # Supabase Configuration
   VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   
   # API Configuration
   VITE_API_BASE_URL=http://localhost:3000
   ```

   **Note**: All frontend environment variables must be prefixed with `VITE_` to be accessible in the browser.

3. Run database migrations:

   ```bash
   yarn migration:run
   ```

   **Note**: The project uses a Session pooler connection for optimal performance with TypeORM. If you encounter connection issues, verify your DATABASE_URL format in the Supabase Dashboard → Settings → Database.

### 4. Build Configuration (Important)

The project includes TypeScript definitions for Vite environment variables in `frontend/src/vite-env.d.ts`. This file is crucial for the build process and defines the available environment variables:

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

This file ensures TypeScript recognizes `import.meta.env` properties and prevents build errors.

### 5. Start Development Servers

From the root directory:

```bash
# Start both backend and frontend concurrently
yarn dev
```

Or start them individually:

```bash
# Backend (runs on http://localhost:3000)
yarn dev:backend

# Frontend (runs on http://localhost:5173)
yarn dev:frontend
```

### 6. Access the Application

- **Frontend Dashboard**: http://localhost:5173
- **Backend API**: http://localhost:3000/shipments

## Status Logic

The application automatically calculates shipment status based on the following logic:

### For Delivered Shipments

- **On Time**: Delivered on or before estimated delivery date
- **Delayed**: Delivered after estimated delivery date

### For In-Transit Shipments

- **Delayed**: Past estimated delivery date
- **On Time**: Due today or tomorrow
- **In Transit**: More than 1 day remaining

## Smart Sorting Logic

The dashboard displays shipments in order of business priority to help operations teams focus on what matters most:

### Sorting Priority

1. **🔴 Delayed Shipments** - Highest priority (overdue, need immediate attention)
2. **🟡 On Time Shipments** - Medium priority (due soon, monitor closely)
3. **🔵 In Transit Shipments** - Lower priority (plenty of time remaining)
4. **✅ Delivered Shipments** - Lowest priority (completed, for reference)

### Within Each Priority Group

- Sorted by **estimated delivery date** (most urgent first)
- Then by **creation date** (newest first)

### Example Dashboard Order

```
🔴 TRK007890123  DELAYED    (4 days overdue)     ← Most urgent
🔴 TRK001234567  DELAYED    (2 days overdue)
🟡 TRK008901234  ON TIME    (due today)
🟡 TRK002345678  ON TIME    (due tomorrow)
🔵 TRK003456789  IN TRANSIT (4 days remaining)
🔵 TRK009012345  IN TRANSIT (6 days remaining)
✅ TRK004567890  DELIVERED  (completed)          ← Least urgent
```

This ensures that **urgent shipments requiring attention are always visible at the top**.

## API Endpoints

### GET /shipments

Returns all shipments with calculated status information, sorted by business priority.

**Sorting Order:**

1. Delayed shipments (most urgent first)
2. On Time shipments (earliest deadline first)
3. In Transit shipments (earliest deadline first)
4. Delivered shipments (most recent first)

### PATCH /shipments/:id/mark-delivered

Marks a shipment as delivered by setting the actual_delivery timestamp.

**Request Body:**

```json
{
  "actual_delivery": "2024-01-15T10:30:00Z" // Optional, defaults to current time
}
```

**Response:**

```json
[
  {
    "id": "uuid",
    "tracking_number": "TRK001234567",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "shipped_date": "2024-01-01T00:00:00Z",
    "estimated_delivery": "2024-01-05T00:00:00Z",
    "actual_delivery": null,
    "carrier": "FedEx",
    "created_at": "2024-01-01T00:00:00Z",
    "status": "In Transit",
    "days_until_delivery": 3
  }
]
```

## Development

### Backend Development

```bash
cd backend
yarn start:dev  # Watch mode
yarn build      # Production build
yarn test       # Run tests
yarn lint       # Check code style
yarn lint:fix   # Fix linting issues
yarn format     # Format code with Prettier
```

### Frontend Development

```bash
cd frontend
yarn dev        # Development server
yarn build      # Production build
yarn preview    # Preview production build
yarn lint       # Check code style
yarn lint:fix   # Fix linting issues
yarn format     # Format code with Prettier
```

### Database Migrations (Backend)

```bash
cd backend
yarn migration:generate -- src/database/migrations/MigrationName  # Generate new migration
yarn migration:run      # Run pending migrations
yarn migration:revert   # Revert last migration
yarn migration:show     # Show migration status
```

### Root Level Commands

```bash
# Lint and format entire monorepo
yarn lint           # Lint all workspaces
yarn lint:fix       # Fix linting issues in all workspaces
yarn format         # Format all files with Prettier
yarn format:check   # Check if files are formatted correctly
```

## Troubleshooting

### Common Build Issues

#### Frontend Build Fails with `import.meta.env` Errors

If you encounter TypeScript errors like:
```
Property 'env' does not exist on type 'ImportMeta'
```

This means the Vite environment types are not properly configured. The solution:

1. Ensure `frontend/src/vite-env.d.ts` exists with the correct type definitions
2. Make sure your `frontend/tsconfig.json` includes the `src` directory
3. Restart your TypeScript language server in your IDE

#### Environment Variables Not Loading

- **Frontend**: Ensure all environment variables are prefixed with `VITE_`
- **Backend**: Check that your `.env` file is in the correct location and not ignored by git
- **Both**: Restart your development servers after changing environment variables

#### Database Connection Issues

- Verify your `DATABASE_URL` format matches Supabase's connection string format
- Ensure you're using the Session pooler URL, not the Direct connection URL
- Check that your Supabase project is active and accessible

## Database Management

### TypeORM Migrations

The project uses TypeORM migrations for database schema management. This ensures consistent database state across environments.

#### Key Commands:

```bash
# Navigate to backend directory
cd backend

# Run all pending migrations
yarn migration:run

# Generate a new migration after changing entities
yarn migration:generate -- src/database/migrations/YourMigrationName

# Revert the last migration
yarn migration:revert

# Show migration status
yarn migration:show

# Synchronize schema (development only - not recommended for production)
yarn schema:sync
```

#### Migration Workflow:

1. **Modify Entity**: Update your TypeORM entity files
2. **Generate Migration**: Run `yarn migration:generate` to create migration files
3. **Review Migration**: Check the generated SQL in the migration file
4. **Run Migration**: Execute `yarn migration:run` to apply changes
5. **Commit**: Add migration files to version control

#### Important Notes:

- **Never** use `synchronize: true` in production
- Always review generated migrations before running them
- Migrations run in sequence based on their timestamp
- Keep migrations small and focused on specific changes