const { db } = require('../src/config/database');
const { app } = require('../src/server');

// Test database setup
const setupTestDatabase = async () => {
  // Create test database if it doesn't exist
  const testDbName = process.env.DB_NAME + '_test';
  
  try {
    // Run migrations for test database
    await db.migrate.latest();
    console.log('✅ Test database migrations completed');
  } catch (error) {
    console.error('❌ Test database setup failed:', error);
    throw error;
  }
};

// Clean up test database
const cleanupTestDatabase = async () => {
  try {
    // Clean up test data
    await db('transactions').del();
    await db('carbon_credits').del();
    await db('verifications').del();
    await db('mrv_data').del();
    await db('projects').del();
    await db('users').del();
    await db('contracts').del();
    
    console.log('✅ Test database cleaned up');
  } catch (error) {
    console.error('❌ Test database cleanup failed:', error);
    throw error;
  }
};

// Create test user
const createTestUser = async (userData = {}) => {
  const defaultUser = {
    email: 'test@example.com',
    password_hash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/4.5.6.7',
    first_name: 'Test',
    last_name: 'User',
    role: 'user',
    is_verified: true,
    is_active: true
  };

  const user = { ...defaultUser, ...userData };
  const [createdUser] = await db('users').insert(user).returning('*');
  return createdUser;
};

// Create test project
const createTestProject = async (projectData = {}) => {
  const defaultProject = {
    owner_id: '00000000-0000-0000-0000-000000000001',
    name: 'Test Blue Carbon Project',
    description: 'A test project for blue carbon sequestration',
    ecosystem_type: 'mangroves',
    project_type: 'restoration',
    status: 'draft',
    start_date: '2024-01-01',
    end_date: '2025-12-31',
    country: 'United States',
    region: 'Florida',
    city: 'Miami',
    center_latitude: 25.7617,
    center_longitude: -80.1918,
    methodology: 'VM0033',
    monitoring_frequency: 'quarterly'
  };

  const project = { ...defaultProject, ...projectData };
  const [createdProject] = await db('projects').insert(project).returning('*');
  return createdProject;
};

// Create test MRV data
const createTestMRVData = async (mrvData = {}) => {
  const defaultMRVData = {
    project_id: '00000000-0000-0000-0000-000000000001',
    data_type: 'satellite',
    data_source: 'sentinel',
    file_name: 'test_data.csv',
    file_path: '/uploads/test_data.csv',
    file_hash: 'test_hash_123',
    mime_type: 'text/csv',
    file_size: 1024,
    metadata: JSON.stringify({ test: true }),
    status: 'uploaded'
  };

  const data = { ...defaultMRVData, ...mrvData };
  const [createdData] = await db('mrv_data').insert(data).returning('*');
  return createdData;
};

// Generate JWT token for testing
const generateTestToken = (user) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'test_secret',
    { expiresIn: '1h' }
  );
};

// Mock external services
const mockExternalServices = () => {
  // Mock IPFS
  jest.mock('ipfs-http-client', () => ({
    create: jest.fn(() => ({
      add: jest.fn().mockResolvedValue({ path: 'QmTestHash123' }),
      cat: jest.fn().mockResolvedValue(Buffer.from('test data'))
    }))
  }));

  // Mock email service
  jest.mock('../src/utils/emailService', () => ({
    sendEmail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    verifyEmailConfig: jest.fn().mockResolvedValue(true)
  }));

  // Mock blockchain services
  jest.mock('ethers', () => ({
    ethers: {
      JsonRpcProvider: jest.fn(),
      Wallet: jest.fn(),
      Contract: jest.fn(),
      parseEther: jest.fn((value) => value),
      formatEther: jest.fn((value) => value.toString())
    }
  }));
};

module.exports = {
  setupTestDatabase,
  cleanupTestDatabase,
  createTestUser,
  createTestProject,
  createTestMRVData,
  generateTestToken,
  mockExternalServices
};
