# BlueCarbon Registry - Technical Summary

## 🏗️ Architecture Overview

```
Frontend (React) ←→ Backend (Node.js) ←→ Database (SQLite)
       ↓                    ↓                    ↓
Blockchain (Polygon)    IoT Sensors        Smart Contracts
```

## 📊 Tech Stack Details

### Frontend
- **React 18** - Latest React with concurrent features
- **Vite** - Fast build tool (3x faster than Create React App)
- **TailwindCSS** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **Redux Toolkit** - State management
- **D3.js & Recharts** - Data visualization
- **Framer Motion** - Animations

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite** - Lightweight database (can switch to PostgreSQL)
- **Knex.js** - SQL query builder
- **JWT** - Authentication tokens
- **Winston** - Logging
- **Morgan** - HTTP logging

### Blockchain
- **Hardhat** - Development environment
- **Ethers.js** - Ethereum library
- **OpenZeppelin** - Smart contract standards
- **Polygon** - Layer 2 blockchain
- **MetaMask** - Wallet integration

### IoT Hardware
- **ESP8266 NodeMCU** - WiFi microcontroller
- **GPS Antenna** - Location tracking (1570-1610MHz)
- **DHT22** - Temperature/humidity sensor
- **Soil moisture sensor** - Water content monitoring
- **pH sensor** - Soil acidity measurement
- **Battery monitor** - Power management

## 🔧 Key Components

### Smart Contracts
```solidity
// CarbonCredit.sol - ERC20 token for carbon credits
- Mint credits based on verified carbon sequestration
- Burn credits when used for offsetting
- Role-based access control
- Pausable for emergency stops
```

### Database Schema
```sql
-- Core tables
users (id, email, password_hash, role, wallet_address)
projects (id, name, location, coordinates, status)
mrv_data (id, project_id, sensor_data, timestamp)
verifications (id, project_id, status, checklist_data)
carbon_credits (id, project_id, amount, token_id)
iot_sensors (id, project_id, type, location, status)
iot_readings (id, sensor_id, data, timestamp)
```

### API Endpoints
```
GET  /api/health/db              - Database health check
GET  /api/dashboard/stats/cards  - Dashboard statistics
GET  /api/dashboard/activities   - Recent activities
GET  /api/mrv/trends            - MRV trend data
GET  /api/mrv/sources           - Data source information
POST /api/iot/sensors/register  - Register new sensor
GET  /api/iot/sensors/:id       - Get sensor data
POST /api/iot/sensors/:id/readings - Add sensor reading
```

## 🚀 Key Features

### 1. Real-time Monitoring
- IoT sensors send data every 15 minutes
- GPS tracking for location verification
- Environmental condition monitoring
- Automated alert system

### 2. Blockchain Integration
- Smart contract deployment on Polygon
- MetaMask wallet connection
- Carbon credit tokenization
- Transaction history tracking

### 3. Verification Workflow
- Multi-step verification process
- Document upload and review
- Field visit coordination
- Stakeholder feedback collection

### 4. Analytics Dashboard
- Real-time carbon metrics
- Interactive data visualization
- Trend analysis and predictions
- Compliance reporting

## 🔒 Security Features

- **JWT Authentication** - Secure user sessions
- **Role-based Access Control** - Admin, verifier, user roles
- **Data Encryption** - Sensitive data protection
- **Blockchain Immutability** - Tamper-proof records
- **Input Validation** - SQL injection prevention
- **Rate Limiting** - API abuse prevention

## 📱 User Interface

### Pages
- **Dashboard** - Overview and analytics
- **Project Registration** - Multi-step project creation
- **Project Management** - Project listing and details
- **Verification Workflow** - Verification process
- **MRV Dashboard** - Monitoring and reporting
- **Blockchain Integration** - Wallet and contract interaction
- **IoT Dashboard** - Sensor data monitoring
- **Settings** - User preferences
- **Profile** - User information
- **Help** - Documentation and support

### Components
- **Responsive Design** - Mobile-first approach
- **Interactive Charts** - D3.js and Recharts
- **Form Validation** - React Hook Form
- **Loading States** - User feedback
- **Error Handling** - Graceful error management

## 🌐 Deployment

### Development
```bash
# Frontend
npm start          # Start Vite dev server (port 4028)

# Backend
cd backend
npm run dev        # Start Node.js server (port 5000)

# Database
npx knex migrate:latest  # Run migrations
npx knex seed:run        # Seed initial data
```

### Production
- **Frontend**: Vite build → Static hosting (Netlify/Vercel)
- **Backend**: Node.js → Cloud hosting (AWS/DigitalOcean)
- **Database**: PostgreSQL → Managed database service
- **Blockchain**: Polygon mainnet deployment

## 📊 Performance Metrics

- **Frontend Load Time**: < 2 seconds
- **API Response Time**: < 200ms
- **Database Queries**: Optimized with indexes
- **IoT Data Processing**: Real-time (15-minute intervals)
- **Blockchain Transactions**: 2-5 seconds on Polygon

## 🔧 Development Tools

- **Version Control**: Git
- **Package Management**: npm
- **Code Quality**: ESLint
- **Testing**: Jest (planned)
- **Documentation**: Markdown
- **API Testing**: Postman/curl

## 🌍 Scalability

- **Microservices Architecture** - Modular components
- **Database Indexing** - Optimized queries
- **Caching Strategy** - Redis (planned)
- **Load Balancing** - Multiple server instances
- **CDN Integration** - Static asset delivery
- **API Rate Limiting** - Abuse prevention

## 🔮 Future Enhancements

- **Machine Learning** - Carbon prediction models
- **Mobile App** - React Native development
- **Advanced Analytics** - AI-powered insights
- **Carbon Marketplace** - Credit trading platform
- **International Expansion** - Multi-language support
- **API Ecosystem** - Third-party integrations

---

*This technical summary provides quick reference for technical questions during your presentation.*
