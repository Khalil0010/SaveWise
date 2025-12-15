# SaveWise - Personal Finance Management Platform

SaveWise is a comprehensive personal finance management platform that helps users track expenses, manage budgets, set savings goals, and gain insights into their financial habits through advanced analytics.

## 🎯 Project Overview

SaveWise is built as a modern, scalable microservices architecture with a React Native mobile application. The platform provides users with:

- **Expense Tracking**: Real-time transaction categorization and tracking
- **Budget Management**: Customizable budgets with spending alerts
- **Savings Goals**: Visual goal tracking with progress monitoring
- **Financial Analytics**: AI-powered insights and spending patterns
- **Multi-account Support**: Bank account integration and synchronization
- **Security First**: End-to-end encryption and secure authentication

## 🏗️ Architecture

The application follows a microservices architecture pattern with the following services:

- **API Gateway**: Request routing and authentication middleware
- **Auth Service**: User authentication, authorization, and session management
- **Transaction Service**: Transaction processing and categorization
- **Budget Service**: Budget creation, monitoring, and alerts
- **Saving Goals Service**: Goal setting and progress tracking
- **Analytics Service**: Financial insights and reporting
- **Notification Service**: Push notifications and email alerts

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with Fastify
- **Database**: PostgreSQL with Redis for caching
- **Message Queue**: RabbitMQ for async communication
- **Authentication**: JWT with refresh tokens
- **API Documentation**: OpenAPI/Swagger
- **Testing**: Jest and Supertest

### Mobile Application
- **Framework**: React Native with TypeScript
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation 6
- **Charts**: Victory Native for data visualization
- **Storage**: AsyncStorage and SecureStore
- **Networking**: Axios with interceptors

### Infrastructure & DevOps
- **Containerization**: Docker and Docker Compose
- **Orchestration**: Kubernetes
- **Infrastructure as Code**: Terraform
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus and Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## 📁 Project Structure

```
savewise/
├── backend/                    # Backend microservices
│   ├── services/              # Individual microservices
│   │   ├── auth-service/      # Authentication & authorization
│   │   ├── transaction-service/ # Transaction processing
│   │   ├── budget-service/    # Budget management
│   │   ├── saving-goals-service/ # Savings goals tracking
│   │   ├── analytics-service/ # Financial analytics
│   │   └── notification-service/ # Notifications
│   ├── api-gateway/          # API gateway service
│   └── shared/               # Shared backend utilities
├── mobile/                   # React Native application
│   └── src/
│       ├── screens/         # App screens
│       ├── components/      # Reusable components
│       ├── services/        # API services
│       ├── store/          # Redux store
│       └── navigation/     # Navigation configuration
├── infrastructure/          # Infrastructure configurations
│   ├── docker/             # Docker configurations
│   ├── kubernetes/         # Kubernetes manifests
│   ├── terraform/          # Infrastructure as Code
│   └── scripts/            # Deployment scripts
├── database/               # Database configurations
│   ├── migrations/         # Database migrations
│   └── seeds/              # Test data seeds
├── docs/                   # Project documentation
└── shared/                 # Shared utilities and types
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and Yarn
- Docker and Docker Compose
- PostgreSQL 14+
- Redis 6+

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/savewise.git
   cd savewise
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development services**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   yarn db:migrate
   yarn db:seed
   ```

6. **Start development servers**
   ```bash
   yarn dev
   ```

The application will be available at:
- Backend API: http://localhost:3000
- API Documentation: http://localhost:3000/docs
- Mobile App: Use Expo Go or run on emulator

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/savewise
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# API Gateway
API_GATEWAY_PORT=3000
API_GATEWAY_RATE_LIMIT=100

# Service URLs
AUTH_SERVICE_URL=http://localhost:3001
TRANSACTION_SERVICE_URL=http://localhost:3002
BUDGET_SERVICE_URL=http://localhost:3003
GOALS_SERVICE_URL=http://localhost:3004
ANALYTICS_SERVICE_URL=http://localhost:3005
NOTIFICATION_SERVICE_URL=http://localhost:3006

# External Services
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Push Notifications
FCM_SERVER_KEY=your-fcm-server-key
APNS_KEY_ID=your-apns-key-id
APNS_TEAM_ID=your-apns-team-id
APNS_BUNDLE_ID=com.savewise.app
```

## 🧪 Testing

Run tests across all workspaces:
```bash
yarn test
```

Run tests for specific service:
```bash
yarn workspace @savewise/backend-auth-service test
```

## 📦 Building for Production

1. **Build all packages**
   ```bash
   yarn build
   ```

2. **Run production Docker containers**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Deploy to Kubernetes**
   ```bash
   kubectl apply -f infrastructure/kubernetes/
   ```

## 🤝 Contributing

Please read our [Development Guide](docs/DEVELOPMENT_GUIDE.md) for detailed information about coding standards, commit conventions, and development workflow.

## 📚 Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Security Guidelines](docs/SECURITY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Development Guide](docs/DEVELOPMENT_GUIDE.md)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Project Board](https://github.com/your-org/savewise/projects)
- [Documentation](https://savewise-docs.netlify.app)
- [API Reference](https://api.savewise.com/docs)

---

**Happy Saving! 💰✨**
