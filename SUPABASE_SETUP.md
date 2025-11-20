# Supabase Setup Guide

This project is configured to work with **Supabase** (PostgreSQL-based).

## Quick Setup

### 1. Get Your Supabase Connection String

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Navigate to **Settings** → **Database**
4. Scroll down to **Connection string** section
5. Copy the **URI** connection string
6. It will look like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.sjxnhaztkqauznmmcnyd.supabase.co:5432/postgres
   ```

### 2. Update Your .env File

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@db.sjxnhaztkqauznmmcnyd.supabase.co:5432/postgres"
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
```

**Important:** Replace `YOUR_ACTUAL_PASSWORD` with your Supabase database password.

### 3. Run Database Migrations

You have two options:

#### Option A: Using Migration Script (Recommended)
```bash
npm install
npm run migrate
```

#### Option B: Using Supabase SQL Editor
1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New query**
3. Copy the entire contents of `migrations/001_create_tables.sql`
4. Paste it into the SQL Editor
5. Click **Run** (or press Ctrl+Enter)

### 4. Verify Tables Created

In Supabase Dashboard → **Table Editor**, you should see:
- ✅ `categories`
- ✅ `services`
- ✅ `service_price_options`

### 5. Start Your Server

```bash
npm run dev
```

## Supabase Features Used

- **PostgreSQL Database**: Full PostgreSQL compatibility
- **Connection Pooling**: Handled by Supabase automatically
- **UUID Support**: Using PostgreSQL's `gen_random_uuid()`
- **ENUM Types**: PostgreSQL native enum types
- **Foreign Keys**: With CASCADE delete

## Security Notes

⚠️ **Important Security Tips:**

1. **Never commit your `.env` file** - It's already in `.gitignore`
2. **Use Environment Variables** in production (Supabase, Vercel, etc.)
3. **Rotate your JWT_SECRET** regularly
4. **Use Supabase Row Level Security (RLS)** if needed for additional security

## Troubleshooting

### Connection Issues

If you get connection errors:

1. **Check your password** - Make sure it's correct in the connection string
2. **Verify project is active** - Check Supabase Dashboard
3. **Check network** - Ensure you can reach Supabase servers
4. **Connection pool limits** - Supabase has connection limits on free tier

### Migration Errors

If migrations fail:

1. **Check if tables already exist** - The SQL uses `CREATE TABLE IF NOT EXISTS`
2. **Check enum types** - Make sure they don't already exist
3. **Run in Supabase SQL Editor** - Sometimes easier to debug there

### Getting Your Database Password

If you forgot your database password:

1. Go to Supabase Dashboard → **Settings** → **Database**
2. Click **Reset database password**
3. Copy the new password and update your `.env` file

## Supabase Dashboard Access

You can manage your data directly in Supabase:

- **Table Editor**: View and edit data
- **SQL Editor**: Run custom queries
- **Database**: View schema and relationships
- **API**: Access REST and GraphQL APIs (if needed)

## Next Steps

Once your database is set up:

1. ✅ Test the login endpoint: `POST /auth/login`
2. ✅ Create a category: `POST /category`
3. ✅ Add services to categories
4. ✅ Test all CRUD operations

Your API is now ready to use with Supabase! 🚀

