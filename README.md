# Backend API - Categories & Services

A RESTful API built with Node.js, Express, and TypeScript for managing categories and services with JWT authentication.

## Features

- JWT-based authentication
- CRUD operations for Categories
- CRUD operations for Services
- Service Price Options management
- PostgreSQL database with raw SQL (pg driver)
- TypeScript for type safety

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

## Installation

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL="postgresql://postgres:[YOUR_PASSWORD]@db.sjxnhaztkqauznmmcnyd.supabase.co:5432/postgres"
   JWT_SECRET=your-secret-key-change-in-production
   JWT_EXPIRES_IN=24h
   ```
   
   **For Supabase:** Get your connection string from Supabase Dashboard → Settings → Database and replace `[YOUR_PASSWORD]` with your actual password.

3. **Set up the database:**
   ```bash
   # Build the project first
   npm run build
   
   # Run migrations to create tables
   npm run migrate
   ```
   
   Alternatively, you can run the SQL file directly in PostgreSQL:
   ```bash
   psql -U username -d database_name -f migrations/001_create_tables.sql
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication

#### Login
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "admin@codesfortomorrow.com",
    "password": "Admin123!@#"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "jwt-token-here",
      "email": "admin@codesfortomorrow.com"
    }
  }
  ```

### Categories

All category endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

#### Create Category
- **POST** `/category`
- **Body:**
  ```json
  {
    "name": "Category Name"
  }
  ```

#### Get All Categories
- **GET** `/category`
- Returns list of all categories with service counts

#### Update Category
- **PUT** `/category/:categoryId`
- **Body:**
  ```json
  {
    "name": "Updated Category Name"
  }
  ```

#### Delete Category
- **DELETE** `/category/:categoryId`
- Only deletes empty categories (with no services)

### Services

All service endpoints require JWT authentication.

#### Create Service
- **POST** `/category/:categoryId/service`
- **Body:**
  ```json
  {
    "name": "Service Name",
    "type": "Normal",
    "priceOptions": [
      {
        "duration": "1 hour",
        "price": 100.00,
        "type": "Hourly"
      }
    ]
  }
  ```
- **Type options:** `Normal`, `VIP`
- **Price Option Type options:** `Hourly`, `Weekly`, `Monthly`

#### Get Services by Category
- **GET** `/category/:categoryId/services`
- Returns all services in a category with their price options

#### Update Service
- **PUT** `/category/:categoryId/service/:serviceId`
- **Body:**
  ```json
  {
    "name": "Updated Service Name",
    "type": "VIP",
    "priceOptions": [
      {
        "duration": "2 hours",
        "price": 200.00,
        "type": "Hourly"
      },
      {
        "duration": "1 week",
        "price": 1000.00,
        "type": "Weekly"
      }
    ]
  }
  ```
- You can add/remove/update price options by providing the full array

#### Delete Service
- **DELETE** `/category/:categoryId/service/:serviceId`

## Database Schema

### Category
- `id` (UUID)
- `name` (String, unique)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### Service
- `id` (UUID)
- `categoryId` (UUID, foreign key)
- `name` (String)
- `type` (Enum: Normal, VIP)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

### ServicePriceOption
- `id` (UUID)
- `serviceId` (UUID, foreign key)
- `duration` (String)
- `price` (Float)
- `type` (Enum: Hourly, Weekly, Monthly)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Scripts

- `npm run dev` - Start development server with hot-reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Postman Collection

To test the API, you can use Postman with the following workflow:

1. **Login** - POST `/auth/login` with credentials
2. **Copy the JWT token** from the response
3. **Set Authorization Header** - Add `Authorization: Bearer <token>` to all subsequent requests
4. **Test Category endpoints** - Create, read, update, delete categories
5. **Test Service endpoints** - Create, read, update, delete services within categories

## Error Handling

The API returns consistent error responses:
```json
{
  "success": false,
  "message": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (e.g., duplicate category name)
- `500` - Internal Server Error

## License

ISC

