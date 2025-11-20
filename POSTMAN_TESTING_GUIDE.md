# Postman Testing Guide

## Quick Start - Testing Your API in Postman

### Step 1: Import Postman Collection

1. **Open Postman**
2. Click **Import** button (top left)
3. Select the `postman_collection.json` file from your project
4. The collection will be imported with all endpoints pre-configured

### Step 2: Start Your Server

Make sure your server is running:
```bash
npm run dev
```

You should see:
```
🚀 Server is running on http://localhost:3000
📝 Environment: development
✅ Database connected
```

### Step 3: Test Login (Get JWT Token)

1. In Postman, open the collection: **Categories & Services API**
2. Go to **Authentication** → **Login**
3. The request is already configured with:
   - Method: `POST`
   - URL: `http://localhost:3000/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "admin@codesfortomorrow.com",
       "password": "Admin123!@#"
     }
     ```
4. Click **Send**
5. You should get a response like:
   ```json
   {
     "success": true,
     "message": "Login successful",
     "data": {
       "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
       "email": "admin@codesfortomorrow.com"
     }
   }
   ```
6. **Important:** The token is automatically saved to the collection variable `jwt_token` (check the Test script in the Login request)

### Step 4: Test Category Endpoints

All category endpoints require the JWT token (automatically included from collection auth).

#### Create Category
1. Go to **Categories** → **Create Category**
2. Method: `POST`
3. URL: `http://localhost:3000/category`
4. Body (JSON):
   ```json
   {
     "name": "Electronics"
   }
   ```
5. Click **Send**
6. Copy the `id` from the response (you'll need it for other requests)

#### Get All Categories
1. Go to **Categories** → **Get All Categories**
2. Method: `GET`
3. URL: `http://localhost:3000/categories`
4. Click **Send**
5. You should see all categories with service counts

#### Update Category
1. Go to **Categories** → **Update Category**
2. Replace `:categoryId` in the URL with an actual category ID
3. Method: `PUT`
4. Body (JSON):
   ```json
   {
     "name": "Updated Category Name"
   }
   ```
5. Click **Send**

#### Delete Category
1. Go to **Categories** → **Delete Category**
2. Replace `:categoryId` in the URL with an actual category ID
3. Method: `DELETE`
4. Click **Send**
5. Note: Only empty categories (with no services) can be deleted

### Step 5: Test Service Endpoints

#### Create Service
1. Go to **Services** → **Create Service**
2. Replace `:categoryId` in the URL with an actual category ID
3. Method: `POST`
4. Body (JSON):
   ```json
   {
     "name": "Laptop Repair",
     "type": "Normal",
     "priceOptions": [
       {
         "duration": "1 hour",
         "price": 100.00,
         "type": "Hourly"
       },
       {
         "duration": "1 week",
         "price": 500.00,
         "type": "Weekly"
       }
     ]
   }
   ```
5. Click **Send**
6. Copy the `id` from the response

#### Get Services by Category
1. Go to **Services** → **Get Services by Category**
2. Replace `:categoryId` in the URL with an actual category ID
3. Method: `GET`
4. Click **Send**

#### Update Service
1. Go to **Services** → **Update Service**
2. Replace both `:categoryId` and `:serviceId` in the URL
3. Method: `PUT`
4. Body (JSON):
   ```json
   {
     "name": "Updated Service Name",
     "type": "VIP",
     "priceOptions": [
       {
         "duration": "2 hours",
         "price": 200.00,
         "type": "Hourly"
       }
     ]
   }
   ```
5. Click **Send**

#### Delete Service
1. Go to **Services** → **Delete Service**
2. Replace both `:categoryId` and `:serviceId` in the URL
3. Method: `DELETE`
4. Click **Send**

## Manual Testing (Without Collection)

If you prefer to test manually:

### 1. Login First
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "admin@codesfortomorrow.com",
  "password": "Admin123!@#"
}
```

Copy the `token` from the response.

### 2. Use Token in Headers
For all other requests, add this header:
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### 3. Test Endpoints

**Create Category:**
```
POST http://localhost:3000/category
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "Electronics"
}
```

**Get All Categories:**
```
GET http://localhost:3000/categories
Authorization: Bearer YOUR_TOKEN_HERE
```

**Create Service:**
```
POST http://localhost:3000/category/CATEGORY_ID/service
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "Laptop Repair",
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

## Common Issues

### 401 Unauthorized
- Make sure you've logged in first
- Check that the token is in the Authorization header
- Token might be expired (login again)

### 404 Not Found
- Check that the server is running on port 3000
- Verify the endpoint URL is correct
- Check that IDs in the URL are valid UUIDs

### 500 Internal Server Error
- Check server console for error messages
- Verify database connection in `.env`
- Make sure tables are created in Supabase

### Connection Refused
- Server might not be running
- Check if port 3000 is already in use
- Verify `npm run dev` is running

## Testing Checklist

- [ ] Server is running (`npm run dev`)
- [ ] Database is connected (check server console)
- [ ] Tables are created in Supabase
- [ ] Login endpoint works
- [ ] JWT token is received
- [ ] Create category works
- [ ] Get categories works
- [ ] Create service works
- [ ] Get services works
- [ ] Update operations work
- [ ] Delete operations work

## Example Test Flow

1. **Login** → Get token
2. **Create Category** → "Electronics" → Save category ID
3. **Get All Categories** → Verify "Electronics" appears
4. **Create Service** → "Laptop Repair" in "Electronics" → Save service ID
5. **Get Services** → Verify "Laptop Repair" appears
6. **Update Service** → Change name to "Premium Laptop Repair"
7. **Update Category** → Change name to "Electronics & Gadgets"
8. **Delete Service** → Remove "Premium Laptop Repair"
9. **Delete Category** → Remove "Electronics & Gadgets" (now empty)

Happy Testing! 🚀

