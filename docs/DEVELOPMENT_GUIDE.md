# SaveWise Development Guide

## 🚀 Getting Started

Welcome to the SaveWise development team! This guide will help you set up your development environment and understand our development practices.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Project Setup](#project-setup)
- [Development Workflow](#development-workflow)
- [Code Standards](#code-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### Required Software
- **Node.js 18+** - JavaScript runtime
- **Yarn** - Package manager (v1.22+)
- **Docker Desktop** - Containerization platform
- **Git** - Version control
- **VS Code** - Recommended IDE (or your preferred editor)

### Recommended VS Code Extensions
- **TypeScript and JavaScript Language Features**
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Docker** - Docker support
- **GitLens** - Git integration
- **Thunder Client** - API testing
- **YAML** - Kubernetes manifests

### System Requirements
- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 20GB free space for dependencies and Docker images
- **OS**: macOS 10.15+, Ubuntu 18.04+, or Windows 10+

## 🏗️ Project Setup

### 1. Repository Setup
```bash
# Clone the repository
git clone https://github.com/your-org/savewise.git
cd savewise

# Add your fork as origin (replace with your fork URL)
git remote add origin https://github.com/your-username/savewise.git

# Add upstream repository
git remote add upstream https://github.com/your-org/savewise.git

# Install dependencies
yarn install
```

### 2. Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
# IMPORTANT: Never commit .env files to git
nano .env  # or use your preferred editor
```

**Key Environment Variables to Configure:**
```env
# Database Configuration
DATABASE_URL=postgresql://savewise_user:savewise_password@localhost:5432/savewise_db

# JWT Secrets (Generate strong unique secrets)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# Service URLs for local development
AUTH_SERVICE_URL=http://localhost:3001
TRANSACTION_SERVICE_URL=http://localhost:3002
BUDGET_SERVICE_URL=http://localhost:3003
GOALS_SERVICE_URL=http://localhost:3004
ANALYTICS_SERVICE_URL=http://localhost:3005
NOTIFICATION_SERVICE_URL=http://localhost:3006

# External Services (Optional for local development)
PLAID_CLIENT_ID=your-plaid-client-id
SMTP_HOST=smtp.gmail.com
```

### 3. Start Development Services
```bash
# Start all services with Docker Compose
yarn docker:up

# Check service health
docker-compose ps

# View logs
docker-compose logs -f api-gateway

# Stop services
yarn docker:down
```

### 4. Database Setup
```bash
# Run database migrations
yarn db:migrate

# Seed test data (optional)
yarn db:seed
```

## 🔄 Development Workflow

### Branch Strategy
We use a **Git Flow** branching strategy:

- **main** - Production-ready code
- **develop** - Integration branch for features
- **feature/feature-name** - New features
- **bugfix/issue-description** - Bug fixes
- **hotfix/critical-fix** - Critical production fixes

### Working with Branches
```bash
# Create a new feature branch
git checkout develop
git pull upstream develop
git checkout -b feature/your-feature-name

# Make changes and commit regularly
git add .
git commit -m "feat: add transaction categorization logic"

# Push to your fork
git push origin feature/your-feature-name

# Create a Pull Request on GitHub
# After approval and merge, clean up
git checkout develop
git pull upstream develop
git branch -d feature/your-feature-name
```

### Commit Message Convention
We follow **Conventional Commits**:

```bash
feat: add new transaction import feature
fix: resolve user authentication bug in logout
docs: update API documentation for budget endpoints
style: fix linting errors in auth service
refactor: simplify transaction categorization logic
test: add unit tests for budget calculations
chore: update Docker dependencies
```

## 📝 Code Standards

### TypeScript Guidelines
```typescript
// Use interfaces for object shapes
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
}

// Use enums for constants
enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer'
}

// Use proper typing for async operations
async function getUserTransactions(
  userId: string,
  options?: TransactionQueryOptions
): Promise<Transaction[]> {
  // Implementation
}

// Use strict null checks
interface UserProfile {
  id: string;
  displayName?: string; // Optional property
}
```

### Code Organization
```
backend/services/auth-service/
├── src/
│   ├── controllers/     # HTTP request handlers
│   ├── services/        # Business logic
│   ├── models/         # Data models
│   ├── middleware/     # Express middleware
│   ├── utils/          # Utility functions
│   ├── config/         # Configuration
│   ├── types/          # TypeScript types
│   └── index.ts        # Entry point
├── tests/
│   ├── unit/           # Unit tests
│   ├── integration/    # Integration tests
│   └── fixtures/       # Test data
├── package.json
└── tsconfig.json
```

### Error Handling
```typescript
// Use custom error classes
export class ValidationError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Consistent error responses
export function errorResponse(
  error: Error,
  statusCode?: number
): IResponse {
  const isDev = process.env.NODE_ENV === 'development';
  
  return {
    success: false,
    error: {
      code: error.name,
      message: error.message,
      details: isDev ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    },
  };
}
```

## 🧪 Testing Guidelines

### Testing Pyramid
- **Unit Tests** - Individual functions and classes (70%)
- **Integration Tests** - Service interactions (20%)
- **End-to-End Tests** - User workflows (10%)

### Writing Tests
```typescript
// Unit test example
import { TransactionService } from '../services/TransactionService';
import { mockTransaction } from '../fixtures/transactions';

describe('TransactionService', () => {
  let transactionService: TransactionService;

  beforeEach(() => {
    transactionService = new TransactionService(mockDatabase);
  });

  describe('createTransaction', () => {
    it('should create a new transaction', async () => {
      const transaction = await transactionService.createTransaction({
        amount: -25.50,
        description: 'Test transaction',
        userId: 'user-123',
      });

      expect(transaction.id).toBeDefined();
      expect(transaction.amount).toBe(-25.50);
      expect(transaction.description).toBe('Test transaction');
    });

    it('should throw ValidationError for invalid amount', async () => {
      await expect(
        transactionService.createTransaction({
          amount: 0,
          description: 'Test',
          userId: 'user-123',
        })
      ).rejects.toThrow(ValidationError);
    });
  });
});
```

### Running Tests
```bash
# Run all tests
yarn test

# Run tests for specific service
yarn workspace @savewise/backend-auth-service test

# Run tests with coverage
yarn test:coverage

# Run tests in watch mode
yarn test:watch

# Run integration tests only
yarn test:integration
```

## 📚 Documentation

### Code Documentation
```typescript
/**
 * Calculates the progress percentage for a savings goal
 * 
 * @param currentAmount - The current saved amount
 * @param targetAmount - The target savings amount
 * @returns Progress percentage (0-100)
 * 
 * @example
 * ```typescript
 * const progress = calculateGoalProgress(2500, 10000);
 * console.log(progress); // 25
 * ```
 */
export function calculateGoalProgress(
  currentAmount: number,
  targetAmount: number
): number {
  if (targetAmount <= 0) {
    throw new Error('Target amount must be greater than 0');
  }
  
  return Math.round((currentAmount / targetAmount) * 100);
}
```

### API Documentation
All API endpoints should be documented using OpenAPI/Swagger:

```typescript
/**
 * @swagger
 * /api/v1/transactions:
 *   post:
 *     summary: Create a new transaction
 *     tags: [Transactions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTransactionRequest'
 *     responses:
 *       201:
 *         description: Transaction created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaction'
 */
app.post('/transactions', async (req, res) => {
  // Implementation
});
```

### Updating Documentation
```bash
# Generate API documentation
yarn docs:generate

# Start documentation server
yarn docs:serve

# Check documentation links
yarn docs:lint
```

## 🤝 Contributing

### Pull Request Process
1. **Before submitting a PR:**
   - Run all tests: `yarn test`
   - Check linting: `yarn lint`
   - Update documentation if needed
   - Add tests for new functionality

2. **PR Template Checklist:**
   - [ ] Tests pass locally
   - [ ] Code follows style guidelines
   - [ ] Documentation updated
   - [ ] No console.log statements
   - [ ] Error handling implemented

3. **Code Review Process:**
   - At least one reviewer required
   - Address all review comments
   - Re-request review after changes
   - Squash commits before merge

### Review Guidelines

**As a Reviewer:**
- Check for security issues
- Verify test coverage
- Ensure code readability
- Validate error handling
- Confirm documentation updates

**As a Contributor:**
- Keep PRs focused and small
- Write descriptive commit messages
- Respond to feedback promptly
- Ask questions when unclear

## 🔧 Development Tools

### Useful Commands
```bash
# Development
yarn dev                    # Start all services in development mode
yarn dev:auth-service       # Start specific service
yarn build                  # Build all services
yarn clean                  # Clean build artifacts

# Code Quality
yarn lint                   # Run ESLint
yarn lint:fix              # Fix ESLint issues automatically
yarn format                # Format code with Prettier
yarn typecheck             # Run TypeScript compiler check

# Testing
yarn test                  # Run all tests
yarn test:watch            # Run tests in watch mode
yarn test:coverage         # Generate coverage report

# Database
yarn db:migrate            # Run database migrations
yarn db:rollback           # Rollback last migration
yarn db:seed               # Seed database with test data
```

### VS Code Tasks
```json
// .vscode/tasks.json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Start Development",
      "type": "shell",
      "command": "yarn dev",
      "group": "build",
      "presentation": {
        "echo": true,
        "reveal": "always",
        "focus": false,
        "panel": "shared"
      }
    },
    {
      "label": "Run Tests",
      "type": "shell",
      "command": "yarn test",
      "group": "test"
    },
    {
      "label": "Lint Code",
      "type": "shell",
      "command": "yarn lint",
      "group": "test"
    }
  ]
}
```

### Debugging

**Node.js Debugging:**
```typescript
// Add debugger statements
function processTransaction(transaction: Transaction) {
  debugger; // This will pause in debugger
  
  // Process transaction logic
}

// VS Code launch configuration
{
  "type": "node",
  "request": "launch",
  "name": "Debug Auth Service",
  "program": "${workspaceFolder}/backend/services/auth-service/src/index.ts",
  "env": {
    "NODE_ENV": "development"
  },
  "runtimeArgs": ["-r", "ts-node/register"]
}
```

**Database Debugging:**
```bash
# Connect to development database
psql postgresql://savewise_user:savewise_password@localhost:5432/savewise_db

# View table schema
\d+ transactions

# Analyze query performance
EXPLAIN ANALYZE SELECT * FROM transactions WHERE user_id = '123';
```

## 🐛 Troubleshooting

### Common Development Issues

**1. Port Already in Use:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different ports in .env
API_GATEWAY_PORT=3001
```

**2. Database Connection Issues:**
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View database logs
docker-compose logs postgres

# Reset database
yarn docker:down
yarn docker:up
yarn db:migrate
```

**3. Module Resolution Errors:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules
yarn install

# Clear TypeScript cache
rm -rf backend/**/node_modules/.cache
yarn typecheck
```

**4. Docker Issues:**
```bash
# Clean up Docker resources
docker system prune -a

# Rebuild images
docker-compose build --no-cache

# Restart services
yarn docker:down
yarn docker:up
```

### Performance Issues
```bash
# Profile application performance
node --prof backend/services/auth-service/src/index.ts

# Analyze profile
node --prof-process isolate-*.log > profile.txt

# Memory usage analysis
node --inspect backend/services/auth-service/src/index.ts
```

## 📖 Additional Resources

### Internal Resources
- **Team Slack**: #savewise-dev
- **Documentation**: https://docs.savewise.com
- **API Documentation**: http://localhost:3000/docs
- **Design System**: https://design.savewise.com

### External Resources
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **React Native Docs**: https://reactnative.dev/docs/getting-started
- **Express.js Guide**: https://expressjs.com/en/guide/
- **PostgreSQL Tutorial**: https://www.postgresql.org/docs/

### Getting Help
1. **Check this guide** - Many common issues are documented here
2. **Search existing issues** - Someone might have solved the same problem
3. **Ask in team chat** - #savewise-dev for quick questions
4. **Create an issue** - For bugs or feature requests
5. **Contact your mentor** - For guidance and code reviews

## 🎯 Development Best Practices

### Performance
- **Use database indexes** for frequently queried fields
- **Implement caching** for expensive operations
- **Lazy load** non-critical resources
- **Optimize images** and static assets

### Security
- **Validate all inputs** on the server side
- **Use parameterized queries** to prevent SQL injection
- **Sanitize user data** before storing
- **Implement proper authentication** for all endpoints

### Scalability
- **Design for horizontal scaling** - stateless services
- **Use async operations** for I/O-bound tasks
- **Implement proper error handling** and retries
- **Monitor performance** and resource usage

### Code Quality
- **Write self-documenting code** with clear names
- **Keep functions small** and focused
- **Use proper abstractions** to avoid code duplication
- **Regular refactoring** to improve code quality

---

Welcome to the team! 🚀 Feel free to reach out to the development team with any questions or concerns.

*Happy coding! 💻✨*
