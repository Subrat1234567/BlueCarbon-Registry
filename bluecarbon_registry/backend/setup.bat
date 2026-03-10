@echo off
echo 🚀 Setting up BlueCarbon Registry Backend...
echo.

REM Check if .env file exists
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ✅ .env file created successfully
) else (
    echo ✅ .env file already exists
)

echo.
echo 🔄 Running database migrations...
call npm run migrate
if %errorlevel% neq 0 (
    echo ❌ Migration failed. Please check your database configuration.
    echo.
    echo 🔧 Troubleshooting:
    echo 1. Make sure PostgreSQL is installed and running
    echo 2. Check your database credentials in .env file
    echo 3. Ensure the database user has permission to create databases
    echo 4. Try running: createdb bluecarbon_registry
    pause
    exit /b 1
)

echo.
echo 🌱 Running database seeds...
call npm run seed
if %errorlevel% neq 0 (
    echo ⚠️  Seeds failed (this is optional)
)

echo.
echo 🎉 Backend setup completed successfully!
echo.
echo 📚 Next steps:
echo 1. Update your .env file with your actual database credentials
echo 2. Run: npm run dev
echo 3. Visit: http://localhost:5000/health
echo.
echo 🔧 Available commands:
echo - npm run dev          # Start development server
echo - npm test             # Run tests
echo - npm run migrate      # Run migrations
echo - npm run seed         # Run seeds
echo.
echo 🔑 Test accounts:
echo Admin: admin@bluecarbonregistry.org / admin123
echo Verifier: verifier@bluecarbonregistry.org / verifier123
echo User: user@example.com / user123
echo.
pause
