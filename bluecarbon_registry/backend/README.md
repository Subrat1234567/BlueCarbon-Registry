# BlueCarbon Registry Backend API

A comprehensive Node.js backend API for the BlueCarbon Registry platform, providing carbon credit verification, tokenization, and MRV (Monitoring, Reporting, and Verification) data processing capabilities.

## 🚀 Features

- **User Management**: Registration, authentication, role-based access control
- **Project Management**: CRUD operations for blue carbon projects
- **MRV Data Processing**: Upload, process, and validate monitoring data
- **Verification Workflow**: Systematic project verification and approval
- **Blockchain Integration**: Smart contract deployment and token management
- **Carbon Credit Management**: Issue, track, and manage carbon credits
- **Real-time Analytics**: Dashboard and reporting capabilities
- **File Upload & Storage**: IPFS integration for document storage
- **Email Notifications**: Automated email system for user communications

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Knex.js ORM
- **Authentication**: JWT tokens with bcrypt password hashing
- **File Upload**: Multer with IPFS storage
- **Blockchain**: Ethers.js for smart contract interaction
- **Email**: Nodemailer with HTML templates
- **Validation**: Joi and express-validator
- **Logging**: Winston
- **Testing**: Jest with Supertest

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 12 or higher
- IPFS node (optional, for file storage)
- Redis (optional, for caching)

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd backend
npm install
```

### 2. Environment Setup

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bluecarbon_registry
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Blockchain
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_wallet_private_key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### 3. Database Setup

```bash
# Run migrations
npm run migrate

# Seed initial data (optional)
npm run seed
```

### 4. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh-token` - Refresh JWT token
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Project Management

- `POST /api/projects` - Create new project
- `GET /api/projects` - List projects with filtering
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/submit` - Submit project for verification

### MRV Data Processing

- `POST /api/mrv/upload` - Upload MRV data files
- `GET /api/mrv` - List MRV data with filtering
- `GET /api/mrv/:id` - Get MRV data details
- `POST /api/mrv/:id/process` - Process MRV data
- `POST /api/mrv/:id/validate` - Validate MRV data
- `GET /api/mrv/:id/download` - Download MRV data file
- `DELETE /api/mrv/:id` - Delete MRV data

### Verification Workflow

- `GET /api/verification` - List verifications
- `GET /api/verification/tasks` - Get verifier tasks
- `GET /api/verification/:id` - Get verification details
- `POST /api/verification/assign` - Assign verification
- `PUT /api/verification/:id` - Update verification
- `POST /api/verification/:id/submit` - Submit verification

### Blockchain Integration

- `POST /api/blockchain/deploy` - Deploy smart contracts
- `GET /api/blockchain/contracts` - Get contract information
- `POST /api/blockchain/mint` - Mint carbon credit tokens
- `POST /api/blockchain/transfer` - Transfer tokens
- `POST /api/blockchain/burn` - Burn tokens
- `GET /api/blockchain/balance/:address` - Get token balance
- `GET /api/blockchain/transactions` - Get transaction history

### Dashboard & Analytics

- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/projects/analytics` - Project analytics
- `GET /api/dashboard/mrv/analytics` - MRV analytics
- `GET /api/dashboard/verification/analytics` - Verification analytics
- `GET /api/dashboard/carbon-credits/analytics` - Carbon credits analytics

## 🗄️ Database Schema

### Core Tables

- **users** - User accounts and authentication
- **projects** - Blue carbon project information
- **mrv_data** - Monitoring, reporting, and verification data
- **verifications** - Project verification records
- **carbon_credits** - Issued carbon credit tokens
- **transactions** - Blockchain transaction records

### Key Relationships

- Users can own multiple projects
- Projects can have multiple MRV data entries
- Projects can have multiple verifications
- Verifications can result in carbon credits
- Carbon credits are linked to projects and verifications

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_NAME` | Database name | `bluecarbon_registry` |
| `JWT_SECRET` | JWT signing secret | Required |
| `IPFS_API_URL` | IPFS API endpoint | `http://localhost:5001` |
| `POLYGON_RPC_URL` | Polygon RPC endpoint | Required |
| `PRIVATE_KEY` | Wallet private key | Required |

### File Upload Configuration

- **Max file size**: 10MB (configurable)
- **Allowed types**: CSV, JSON, Excel, PDF, images
- **Storage**: Local filesystem with IPFS integration
- **Processing**: Automatic data validation and carbon calculation

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit tests**: Individual function testing
- **Integration tests**: API endpoint testing
- **E2E tests**: Complete workflow testing
- **Mock data**: Comprehensive test fixtures

## 📊 Monitoring & Logging

### Logging Levels

- **ERROR**: System errors and exceptions
- **WARN**: Warning messages and recoverable errors
- **INFO**: General information and user actions
- **DEBUG**: Detailed debugging information

### Health Checks

- `GET /health` - Basic health check
- Database connectivity
- External service availability
- System resource usage

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**
   ```bash
   NODE_ENV=production
   DB_SSL=true
   JWT_SECRET=your_production_secret
   ```

2. **Database Migration**
   ```bash
   npm run migrate
   ```

3. **Start Production Server**
   ```bash
   npm start
   ```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: API request rate limiting
- **Input Validation**: Comprehensive input sanitization
- **CORS Protection**: Configurable cross-origin policies
- **Helmet Security**: Security headers middleware
- **File Upload Security**: Type and size validation

## 📈 Performance Optimization

- **Database Indexing**: Optimized database queries
- **Connection Pooling**: Efficient database connections
- **Compression**: Response compression middleware
- **Caching**: Redis caching for frequently accessed data
- **File Streaming**: Efficient file upload/download

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- **Documentation**: Check the API documentation
- **Issues**: Create a GitHub issue
- **Email**: support@bluecarbonregistry.org

## 🔄 API Versioning

The API uses URL versioning:
- Current version: v1
- Future versions: v2, v3, etc.

## 📋 Changelog

### v1.0.0 (Current)
- Initial release
- Core CRUD operations
- Authentication system
- MRV data processing
- Blockchain integration
- Verification workflow
- Dashboard analytics
