# 🚀 BlueCarbon Registry Backend Setup Guide

This guide will help you set up the BlueCarbon Registry backend API on Windows.

## 📋 Prerequisites

Before starting, make sure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **PostgreSQL** (v12 or higher)
   - Download from: https://www.postgresql.org/download/windows/
   - During installation, remember the password you set for the `postgres` user
   - Verify installation: `psql --version`

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/download/win

## 🛠️ Quick Setup (Recommended)

### Option 1: Automated Setup (Windows)

1. **Open Command Prompt** in the backend directory
2. **Run the setup script:**
   ```cmd
   setup.bat
   ```

This will automatically:
- Create the `.env` file
- Run database migrations
- Seed the database with sample data
- Show you the next steps

### Option 2: Manual Setup

If the automated setup doesn't work, follow these steps:

#### Step 1: Install Dependencies
```cmd
npm install
```

#### Step 2: Configure Environment
```cmd
copy env.example .env
```

Edit the `.env` file with your database credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bluecarbon_registry
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_SSL=false

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
```

#### Step 3: Create Database
```cmd
createdb bluecarbon_registry
```

#### Step 4: Run Migrations
```cmd
npm run migrate
```

#### Step 5: Seed Database (Optional)
```cmd
npm run seed
```

## 🚀 Starting the Server

Once setup is complete, start the development server:

```cmd
npm run dev
```

The API will be available at: `http://localhost:5000`

### Health Check
Visit: `http://localhost:5000/health`

## 🧪 Testing

Run the test suite:
```cmd
npm test
```

Run tests with coverage:
```cmd
npm run test:coverage
```

## 📊 Database Management

### Run Migrations
```cmd
npm run migrate
```

### Rollback Migrations
```cmd
npm run migrate:rollback
```

### Create New Migration
```cmd
npm run migrate:make migration_name
```

### Run Seeds
```cmd
npm run seed
```

### Create New Seed
```cmd
npm run seed:make seed_name
```

## 🔑 Test Accounts

After running seeds, you can use these test accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bluecarbonregistry.org | admin123 |
| Verifier | verifier@bluecarbonregistry.org | verifier123 |
| User | user@example.com | user123 |

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### MRV Data
- `POST /api/mrv/upload` - Upload MRV data
- `GET /api/mrv` - List MRV data
- `POST /api/mrv/:id/process` - Process MRV data

### Verification
- `GET /api/verification` - List verifications
- `POST /api/verification/assign` - Assign verification
- `PUT /api/verification/:id` - Update verification

### Blockchain
- `GET /api/blockchain/contracts` - Get contract info
- `POST /api/blockchain/mint` - Mint tokens
- `GET /api/blockchain/balance/:address` - Get token balance

## 🔧 Troubleshooting

### Common Issues

#### 1. "No configuration file found" Error
**Solution:** Make sure you're in the backend directory and the `knexfile.js` exists.

#### 2. Database Connection Failed
**Solutions:**
- Check if PostgreSQL is running
- Verify database credentials in `.env` file
- Ensure the database exists: `createdb bluecarbon_registry`
- Check if the user has permission to create databases

#### 3. Port Already in Use
**Solution:** Change the port in `.env` file:
```env
PORT=5001
```

#### 4. Migration Fails
**Solutions:**
- Check database connection
- Ensure database exists
- Check user permissions
- Try: `npm run migrate:rollback` then `npm run migrate`

#### 5. Tests Fail
**Solutions:**
- Make sure test database is set up
- Check if all dependencies are installed
- Run: `npm install` to ensure all packages are installed

### Getting Help

If you encounter issues:

1. **Check the logs** - Look for error messages in the console
2. **Verify prerequisites** - Make sure Node.js and PostgreSQL are installed
3. **Check configuration** - Verify your `.env` file settings
4. **Test database connection** - Try connecting with `psql`

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/     # API controllers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── server.js        # Main server file
├── migrations/          # Database migrations
├── seeds/              # Database seeds
├── tests/              # Test files
├── knexfile.js         # Knex configuration
├── package.json        # Dependencies and scripts
└── .env               # Environment variables
```

## 🎯 Next Steps

1. **Test the API** - Use the test accounts to explore the endpoints
2. **Configure Frontend** - Update your React frontend to use the new APIs
3. **Deploy Smart Contracts** - Deploy the blockchain contracts
4. **Production Setup** - Configure for production deployment

## 📞 Support

If you need help:
- Check the logs for error messages
- Verify all prerequisites are installed
- Ensure database is running and accessible
- Check the API documentation at `/api/docs` (if available)

Happy coding! 🚀
