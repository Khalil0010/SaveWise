# SaveWise Monorepo

A comprehensive monorepo housing all SaveWise backend microservices, shared packages, API gateway, and React Native mobile client. Built with Yarn Workspaces for efficient dependency management and development workflow.

## Repository Structure

```
savewise-monorepo/
├── apps/
│   └── mobile/                    # React Native mobile application
├── packages/
│   ├── gateway/                   # API Gateway service
│   ├── services/                  # Microservices
│   │   ├── auth/                  # Authentication service
│   │   ├── user/                  # User management service
│   │   ├── transaction/           # Transaction service
│   │   ├── budget/                # Budget service
│   │   └── notification/          # Notification service
│   └── shared/                    # Shared packages
│       ├── config/                # Shared configuration
│       ├── constants/             # Shared constants
│       ├── types/                 # TypeScript types & interfaces
│       ├── utils/                 # Utility functions
│       ├── logger/                # Logging utilities
│       └── database/              # Database connections & migrations
├── docker-compose.yml             # Docker Compose for local development
├── .env.example                   # Environment variables template
├── .eslintrc.json                 # ESLint configuration
├── .prettierrc.json               # Prettier configuration
├── jest.config.js                 # Jest testing configuration
├── tsconfig.json                  # Root TypeScript configuration
├── package.json                   # Root package configuration with workspaces
└── README.md                      # This file
```

## Prerequisites

- **Node.js**: >= 18.0.0
- **Yarn**: >= 3.6.0
- **Docker** & **Docker Compose**: for local database and cache
- **Git**: for version control

## Installation & Setup

### 1. Install Dependencies

```bash
yarn install
```

This will install all dependencies for the root workspace and all nested workspaces defined in `package.json`.

### 2. Setup Environment Variables

Copy the environment template file and configure it for your local environment:

```bash
cp .env.example .env
```

Update `.env` with your local configuration (database credentials, API keys, etc.).

### 3. Start Local Infrastructure

Start PostgreSQL and Redis using Docker Compose:

```bash
docker-compose up -d
```

Wait for services to be healthy (check health status):

```bash
docker-compose ps
```

All services should show "healthy" status before proceeding.

### 4. Build the Monorepo

Build all packages in topological order:

```bash
yarn build
```

### 5. Run Database Migrations (When Available)

Once migration scripts are implemented:

```bash
yarn workspace @savewise/database migrate
```

## Available Scripts

### Development

- `yarn dev` - Start all services in development mode (watch mode)
- `yarn build` - Build all packages (including dependencies)
- `yarn build:only` - Build only packages with changes (no dev dependencies)

### Testing

- `yarn test` - Run tests for all packages
- `yarn test:coverage` - Run tests with coverage reports

### Code Quality

- `yarn lint` - Run ESLint on all packages
- `yarn lint:fix` - Fix ESLint issues automatically
- `yarn type-check` - Run TypeScript type checking

### Maintenance

- `yarn clean` - Remove all build artifacts, caches, and node_modules
- `yarn setup` - Full setup: install dependencies and build

## Workspace Scripts

You can run scripts in specific workspaces:

```bash
# Run test in a specific package
yarn workspace @savewise/auth test

# Run build in shared package
yarn workspace @savewise/shared-types build

# List all available workspaces
yarn workspaces list
```

## Working with Workspaces

### Adding Dependencies to a Workspace

```bash
# Add to a specific workspace
yarn workspace @savewise/auth add express

# Add dev dependency
yarn workspace @savewise/auth add -D @types/express

# Add to root (shared dev dependency)
yarn add -D typescript -W
```

### Creating a New Service

1. Create the service directory:
```bash
mkdir packages/services/my-service
cd packages/services/my-service
```

2. Create a `package.json`:
```json
{
  "name": "@savewise/my-service",
  "version": "0.1.0",
  "private": true,
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc -w",
    "test": "jest",
    "lint": "eslint src",
    "clean": "rm -rf dist"
  }
}
```

3. Create required directories:
```bash
mkdir -p src
```

4. Create `tsconfig.json` (reference root config):
```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src"],
  "references": []
}
```

5. Reinstall dependencies:
```bash
yarn install
```

## Development Workflow

### For Backend Services/Packages

1. Create your TypeScript files in `src/`
2. Export public APIs from `src/index.ts`
3. Add build script in service's `package.json`
4. Reference the package in dependent services using the `@savewise/*` namespace

### For Testing

- Place test files next to source code: `src/module.test.ts` or in `src/__tests__/`
- Run tests: `yarn test` or `yarn workspace @savewise/auth test`
- View coverage: `yarn test:coverage`

## Docker & Local Infrastructure

### Start Services

```bash
docker-compose up -d
```

### Stop Services

```bash
docker-compose down
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Reset Data

```bash
# Remove containers and volumes
docker-compose down -v
```

### Connection Details (from `.env.example`)

- **PostgreSQL**
  - Host: `localhost`
  - Port: `5432`
  - User: `savewise`
  - Password: `savewise123`
  - Database: `savewise`

- **Redis**
  - Host: `localhost`
  - Port: `6379`

## Git Workflow

### Branch Naming Convention

- Feature: `feature/description`
- Bugfix: `bugfix/description`
- Hotfix: `hotfix/description`
- Release: `release/version`

### Commit Guidelines

Follow conventional commits:
- `feat: add new feature`
- `fix: resolve issue`
- `refactor: improve code structure`
- `test: add/update tests`
- `docs: update documentation`
- `chore: dependency updates`

### Before Pushing

1. Run linting and type checking:
```bash
yarn lint
yarn type-check
```

2. Run tests:
```bash
yarn test
```

3. Commit with clear messages:
```bash
git commit -m "feat: add user authentication"
```

## Troubleshooting

### Port Already in Use

If ports are already in use:

```bash
# Change ports in .env
DB_PORT=5433
REDIS_PORT=6380

# Restart containers
docker-compose down
docker-compose up -d
```

### Node Modules Issues

Clear and reinstall dependencies:

```bash
yarn clean
yarn install
```

### Build Errors

Verify TypeScript configuration and dependencies:

```bash
yarn type-check
yarn lint
```

### Docker Container Failures

Check container logs:

```bash
docker-compose logs postgres
docker-compose logs redis
```

## Contributing Guidelines

1. Create a feature branch from `main`
2. Make changes following the code style (enforced by ESLint/Prettier)
3. Write tests for new functionality
4. Run `yarn lint:fix` and `yarn test` before committing
5. Submit a pull request with clear description
6. Ensure all CI checks pass

## Code Style & Formatting

### Automatic Formatting

```bash
yarn lint:fix
```

This will:
- Fix ESLint issues automatically
- Format code with Prettier

### Manual Checks

```bash
# Check for linting issues
yarn lint

# Check TypeScript types
yarn type-check

# Run tests
yarn test
```

## Performance Tips

- Use `yarn workspaces foreach --parallel` for parallel execution
- Use `yarn workspaces foreach --topological` for dependency-aware builds
- Reference packages using `@savewise/*` namespace instead of relative paths

## Useful Links

- [Yarn Workspaces Documentation](https://yarnpkg.com/features/workspaces)
- [TypeScript Project References](https://www.typescriptlang.org/docs/handbook/project-references.html)
- [ESLint Documentation](https://eslint.org/docs/)
- [Prettier Documentation](https://prettier.io/docs/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)

## License

Proprietary - SaveWise

## Support

For questions or issues, please contact the development team or create an issue in the repository.
