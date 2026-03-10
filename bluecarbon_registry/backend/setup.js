const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up BlueCarbon Registry Backend...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from template...');
  try {
    fs.copyFileSync(path.join(__dirname, 'env.example'), envPath);
    console.log('✅ .env file created successfully');
  } catch (error) {
    console.error('❌ Failed to create .env file:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists');
}

// Check if PostgreSQL is running
console.log('\n🔍 Checking PostgreSQL connection...');
try {
  const { Client } = require('pg');
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: 'postgres' // Connect to default database first
  });

  client.connect()
    .then(() => {
      console.log('✅ PostgreSQL connection successful');
      
      // Create database if it doesn't exist
      const dbName = process.env.DB_NAME || 'bluecarbon_registry';
      return client.query(`SELECT 1 FROM pg_database WHERE datname = '${dbName}'`);
    })
    .then((result) => {
      if (result.rows.length === 0) {
        console.log(`📊 Creating database: ${process.env.DB_NAME || 'bluecarbon_registry'}...`);
        return client.query(`CREATE DATABASE "${process.env.DB_NAME || 'bluecarbon_registry'}"`);
      } else {
        console.log('✅ Database already exists');
        return Promise.resolve();
      }
    })
    .then(() => {
      client.end();
      console.log('✅ Database setup complete');
      
      // Run migrations
      console.log('\n🔄 Running database migrations...');
      try {
        execSync('npx knex migrate:latest', { stdio: 'inherit', cwd: __dirname });
        console.log('✅ Database migrations completed');
      } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
      }
      
      // Run seeds (optional)
      console.log('\n🌱 Running database seeds...');
      try {
        execSync('npx knex seed:run', { stdio: 'inherit', cwd: __dirname });
        console.log('✅ Database seeds completed');
      } catch (error) {
        console.log('⚠️  Seeds failed (this is optional):', error.message);
      }
      
      console.log('\n🎉 Backend setup completed successfully!');
      console.log('\n📚 Next steps:');
      console.log('1. Update your .env file with your actual database credentials');
      console.log('2. Run: npm run dev');
      console.log('3. Visit: http://localhost:5000/health');
      console.log('\n🔧 Available commands:');
      console.log('- npm run dev          # Start development server');
      console.log('- npm test             # Run tests');
      console.log('- npm run migrate      # Run migrations');
      console.log('- npm run seed         # Run seeds');
      
    })
    .catch((error) => {
      console.error('❌ Database setup failed:', error.message);
      console.log('\n🔧 Troubleshooting:');
      console.log('1. Make sure PostgreSQL is installed and running');
      console.log('2. Check your database credentials in .env file');
      console.log('3. Ensure the database user has permission to create databases');
      console.log('4. Try running: createdb bluecarbon_registry');
      process.exit(1);
    });
} catch (error) {
  console.error('❌ Failed to check PostgreSQL:', error.message);
  console.log('\n🔧 Please install PostgreSQL and try again');
  process.exit(1);
}
