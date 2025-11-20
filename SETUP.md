# Setup Instructions

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.sjxnhaztkqauznmmcnyd.supabase.co:5432/postgres"
   JWT_SECRET=your-secret-key-change-in-production
   JWT_EXPIRES_IN=24h
   ```

   **For Supabase users:**
   - Get your connection string from Supabase Dashboard → Settings → Database
   - Replace `[YOUR_PASSWORD]` with your actual database password
   - The connection string format: `postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres`
   
   **For local PostgreSQL:**
   - Use: `postgresql://username:password@localhost:5432/database_name?schema=public`

3. **Set Up Database**
   
   Option 1: Using migration script
   ```bash
   # Build the project first
   npm run build
   
   # Run migrations
   npm run migrate
   ```
   
   Option 2: Run SQL directly
   ```bash
   psql -U username -d database_name -f migrations/001_create_tables.sql
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## Database Setup

### Using Supabase (Recommended for this project)

1. **Get your Supabase connection string:**
   - Go to your Supabase Dashboard
   - Navigate to Settings → Database
   - Copy the connection string (URI format)
   - Replace `[YOUR-PASSWORD]` with your database password

2. **Update `.env` file:**
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.sjxnhaztkqauznmmcnyd.supabase.co:5432/postgres"
   ```

3. **Run migrations:**
   ```bash
   npm run migrate
   ```
   Or run the SQL directly in Supabase SQL Editor:
   - Go to Supabase Dashboard → SQL Editor
   - Copy and paste the contents of `migrations/001_create_tables.sql`
   - Click "Run"

### Using Local PostgreSQL

If you prefer local development:

#### Option 1: Local Installation
1. Install PostgreSQL from https://www.postgresql.org/download/
2. Create a database:
   ```sql
   CREATE DATABASE categories_services;
   ```
3. Update `.env` with your connection string

#### Option 2: Docker
```bash
docker run --name postgres-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=categories_services -p 5432:5432 -d postgres
```

Then use this connection string in `.env`:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/categories_services?schema=public"
```

## Testing with Postman

1. Import the `postman_collection.json` file into Postman
2. First, run the **Login** request to get your JWT token
3. The token will be automatically saved to the collection variable
4. All other requests will use this token automatically

## API Endpoints Summary

### Authentication
- `POST /auth/login` - Login (no auth required)

### Categories (all require JWT)
- `POST /category` - Create category
- `GET /categories` - Get all categories
- `PUT /category/:categoryId` - Update category
- `DELETE /category/:categoryId` - Delete empty category

### Services (all require JWT)
- `POST /category/:categoryId/service` - Create service
- `GET /category/:categoryId/services` - Get services in category
- `PUT /category/:categoryId/service/:serviceId` - Update service
- `DELETE /category/:categoryId/service/:serviceId` - Delete service

## Default Login Credentials

- **Email:** admin@codesfortomorrow.com
- **Password:** Admin123!@#

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check your `DATABASE_URL` in `.env`
- Ensure the database exists

### Port Already in Use
Change the `PORT` in `.env` file or stop the process using port 3000

