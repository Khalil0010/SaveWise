# SaveWise API Documentation

## 🚀 API Overview

SaveWise provides a RESTful API that follows OpenAPI 3.0 specifications. The API is organized around microservices, with each service handling specific domain functionality.

### Base URL
```
Development: http://localhost:3000
Staging: https://api-staging.savewise.com
Production: https://api.savewise.com
```

### Authentication
All API requests require authentication using Bearer JWT tokens:
```
Authorization: Bearer <your_jwt_token>
```

## 📋 API Endpoints

### Authentication Service (`/auth`)

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "dateOfBirth": "1990-01-01",
  "termsAccepted": true,
  "marketingConsent": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token",
      "expiresIn": 3600
    }
  }
}
```

#### POST /auth/login
Authenticate user and receive tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "lastLoginAt": "2023-12-01T10:30:00Z"
    },
    "tokens": {
      "accessToken": "jwt_token",
      "refreshToken": "refresh_token",
      "expiresIn": 3600
    }
  }
}
```

#### POST /auth/refresh
Refresh expired access token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

#### POST /auth/logout
Invalidate current session.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST /auth/forgot-password
Request password reset email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

#### POST /auth/reset-password
Reset password using token.

**Request Body:**
```json
{
  "token": "reset_token",
  "newPassword": "NewSecurePassword123!"
}
```

### Transaction Service (`/transactions`)

#### GET /transactions
Retrieve user's transactions with filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20, max: 100)
- `startDate` (string): Filter from date (YYYY-MM-DD)
- `endDate` (string): Filter to date (YYYY-MM-DD)
- `category` (string): Filter by category
- `accountId` (string): Filter by account
- `amountMin` (number): Minimum amount
- `amountMax` (number): Maximum amount
- `search` (string): Search in description

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "amount": -25.50,
        "description": "Coffee Shop Purchase",
        "category": {
          "id": "uuid",
          "name": "Food & Dining",
          "color": "#FF6B6B"
        },
        "accountId": "uuid",
        "date": "2023-12-01T08:30:00Z",
        "merchant": "Starbucks",
        "location": {
          "latitude": 40.7128,
          "longitude": -74.0060
        },
        "tags": ["coffee", "morning", "work"],
        "isRecurring": false,
        "createdAt": "2023-12-01T08:30:00Z",
        "updatedAt": "2023-12-01T08:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

#### POST /transactions
Create a new transaction.

**Request Body:**
```json
{
  "amount": -15.75,
  "description": "Lunch at restaurant",
  "categoryId": "uuid",
  "accountId": "uuid",
  "date": "2023-12-01T12:00:00Z",
  "merchant": "Local Restaurant",
  "location": {
    "latitude": 40.7589,
    "longitude": -73.9851
  },
  "tags": ["lunch", "business"],
  "isRecurring": false
}
```

#### PUT /transactions/:id
Update an existing transaction.

#### DELETE /transactions/:id
Delete a transaction.

#### GET /transactions/categories
Retrieve all transaction categories.

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "uuid",
        "name": "Food & Dining",
        "color": "#FF6B6B",
        "icon": "restaurant",
        "parentId": null,
        "isSystem": true,
        "budgetLimit": 500.00,
        "currentSpend": 125.75
      }
    ]
  }
}
```

#### POST /transactions/import
Import transactions from CSV file.

**Request:** multipart/form-data
- `file`: CSV file
- `accountId`: Target account UUID
- `dateFormat`: Date format in CSV (default: YYYY-MM-DD)

### Budget Service (`/budgets`)

#### GET /budgets
Retrieve user's budgets.

**Response:**
```json
{
  "success": true,
  "data": {
    "budgets": [
      {
        "id": "uuid",
        "name": "Monthly Budget",
        "period": "monthly",
        "startDate": "2023-12-01",
        "endDate": "2023-12-31",
        "totalAmount": 2000.00,
        "spentAmount": 756.25,
        "remainingAmount": 1243.75,
        "categories": [
          {
            "categoryId": "uuid",
            "allocatedAmount": 500.00,
            "spentAmount": 125.75,
            "percentage": 25,
            "isOverBudget": false
          }
        ],
        "isActive": true,
        "createdAt": "2023-12-01T00:00:00Z"
      }
    ]
  }
}
```

#### POST /budgets
Create a new budget.

**Request Body:**
```json
{
  "name": "Monthly Budget",
  "period": "monthly",
  "startDate": "2023-12-01",
  "endDate": "2023-12-31",
  "totalAmount": 2000.00,
  "categories": [
    {
      "categoryId": "uuid",
      "allocatedAmount": 500.00
    }
  ]
}
```

#### PUT /budgets/:id
Update budget.

#### GET /budgets/:id/analytics
Get budget spending analytics.

**Query Parameters:**
- `period` (string): Analysis period (7d, 30d, 90d, 1y)

**Response:**
```json
{
  "success": true,
  "data": {
    "analytics": {
      "totalSpent": 756.25,
      "averageDailySpending": 25.21,
      "topSpendingCategory": {
        "name": "Food & Dining",
        "amount": 234.50,
        "percentage": 31.0
      },
      "dailySpendingTrend": [
        {
          "date": "2023-12-01",
          "amount": 45.75
        }
      ],
      "projectedMonthEnd": 1897.25,
      "budgetVariance": -102.75
    }
  }
}
```

### Goals Service (`/goals`)

#### GET /goals
Retrieve user's savings goals.

**Response:**
```json
{
  "success": true,
  "data": {
    "goals": [
      {
        "id": "uuid",
        "name": "Emergency Fund",
        "description": "6 months of expenses",
        "targetAmount": 10000.00,
        "currentAmount": 3250.75,
        "targetDate": "2024-06-01",
        "priority": "high",
        "category": "emergency",
        "progress": 32.5,
        "monthlyContribution": 500.00,
        "isCompleted": false,
        "createdAt": "2023-01-01T00:00:00Z",
        "milestones": [
          {
            "id": "uuid",
            "amount": 2500.00,
            "title": "Quarter Milestone",
            "isCompleted": true,
            "completedAt": "2023-09-15T00:00:00Z"
          }
        ]
      }
    ]
  }
}
```

#### POST /goals
Create a new savings goal.

**Request Body:**
```json
{
  "name": "Vacation Fund",
  "description": "Trip to Europe",
  "targetAmount": 5000.00,
  "currentAmount": 0.00,
  "targetDate": "2024-08-01",
  "priority": "medium",
  "category": "travel",
  "monthlyContribution": 400.00
}
```

#### PUT /goals/:id
Update savings goal.

#### POST /goals/:id/contribute
Add contribution to goal.

**Request Body:**
```json
{
  "amount": 200.00,
  "description": "Monthly contribution",
  "date": "2023-12-01T00:00:00Z"
}
```

### Analytics Service (`/analytics`)

#### GET /analytics/spending-overview
Get spending overview for specified period.

**Query Parameters:**
- `period` (string): Analysis period (7d, 30d, 90d, 1y)
- `startDate` (string): Custom start date
- `endDate` (string): Custom end date

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalIncome": 5000.00,
      "totalExpenses": 2756.25,
      "netSavings": 2243.75,
      "savingsRate": 44.9,
      "averageDailySpending": 91.88,
      "biggestExpense": {
        "amount": -500.00,
        "description": "Rent Payment",
        "date": "2023-12-01T00:00:00Z"
      }
    },
    "categoryBreakdown": [
      {
        "category": "Housing",
        "amount": 1500.00,
        "percentage": 54.4,
        "trend": "stable"
      }
    ],
    "monthlyComparison": [
      {
        "month": "2023-11",
        "income": 4800.00,
        "expenses": 2650.00,
        "netSavings": 2150.00
      }
    ]
  }
}
```

#### GET /analytics/spending-trends
Get spending trend analysis.

**Query Parameters:**
- `period` (string): Analysis period (30d, 90d, 1y)
- `granularity` (string): Data granularity (daily, weekly, monthly)

#### GET /analytics/financial-health
Get financial health score and recommendations.

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 78,
    "grade": "B+",
    "recommendations": [
      {
        "type": "savings_rate",
        "priority": "high",
        "title": "Increase Savings Rate",
        "description": "Your savings rate is below the recommended 20%.",
        "action": "Consider reducing discretionary spending by $200/month"
      }
    ],
    "metrics": {
      "emergencyFund": {
        "current": 3.2,
        "recommended": 6,
        "status": "needs_improvement"
      },
      "debtToIncome": {
        "current": 0.15,
        "recommended": 0.36,
        "status": "good"
      }
    }
  }
}
```

### Notification Service (`/notifications`)

#### GET /notifications
Retrieve user's notifications.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `type` (string): Filter by type
- `read` (boolean): Filter by read status

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "budget_alert",
        "title": "Budget Alert",
        "message": "You've spent 80% of your Food & Dining budget",
        "data": {
          "budgetId": "uuid",
          "categoryId": "uuid",
          "spentPercentage": 80
        },
        "isRead": false,
        "createdAt": "2023-12-01T10:30:00Z"
      }
    ],
    "unreadCount": 3,
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

#### PUT /notifications/:id/read
Mark notification as read.

#### PUT /notifications/mark-all-read
Mark all notifications as read.

#### GET /notifications/preferences
Get user's notification preferences.

#### PUT /notifications/preferences
Update notification preferences.

**Request Body:**
```json
{
  "email": {
    "budgetAlerts": true,
    "goalMilestones": true,
    "weeklyReports": true,
    "marketingEmails": false
  },
  "push": {
    "budgetAlerts": true,
    "goalMilestones": true,
    "securityAlerts": true,
    "transactionAlerts": false
  },
  "sms": {
    "securityAlerts": true,
    "budgetAlerts": false
  }
}
```

## 🔧 Error Handling

All API responses follow a consistent error format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The provided data is invalid",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ],
    "timestamp": "2023-12-01T10:30:00Z",
    "requestId": "uuid"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Internal server error |

## 🔐 Rate Limiting

API requests are subject to rate limiting:

- **Standard endpoints**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 5 requests per minute per IP
- **Data import endpoints**: 10 requests per hour per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1701430400
```

## 📊 Webhooks

SaveWise supports webhooks for real-time event notifications.

### Supported Events
- `transaction.created`
- `budget.exceeded`
- `goal.milestone_reached`
- `user.login`
- `account.connected`

### Webhook Payload Example
```json
{
  "event": "budget.exceeded",
  "timestamp": "2023-12-01T10:30:00Z",
  "data": {
    "userId": "uuid",
    "budgetId": "uuid",
    "categoryId": "uuid",
    "currentSpending": 525.00,
    "budgetAmount": 500.00,
    "exceededBy": 25.00
  }
}
```

## 📱 Mobile App Integration

### Expo/React Native Setup
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://api.savewise.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = await SecureStore.getItemAsync('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try to refresh token
      const refreshToken = await SecureStore.getItemAsync('refreshToken');
      if (refreshToken) {
        try {
          const response = await api.post('/auth/refresh', {
            refreshToken,
          });
          const { accessToken } = response.data.data.tokens;
          await SecureStore.setItemAsync('accessToken', accessToken);
          
          // Retry original request
          error.config.headers.Authorization = `Bearer ${accessToken}`;
          return api.request(error.config);
        } catch (refreshError) {
          // Redirect to login
          await SecureStore.deleteItemAsync('accessToken');
          await SecureStore.deleteItemAsync('refreshToken');
          // Navigate to login screen
        }
      }
    }
    return Promise.reject(error);
  }
);
```

---

*This API documentation is automatically generated from OpenAPI specifications and is kept up-to-date with each release.*
