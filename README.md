# Node.js REST API with Prisma & MySQL

Production-ready REST API built with Node.js, Express, TypeScript, and Prisma ORM.

## Features

- 🚀 **Node.js + Express + TypeScript**
- 🗄️ **Prisma ORM** with MySQL
- 🔗 **Many-to-Many** relationship (User ↔ Role)
- ✅ **Zod** validation
- 🔒 **Security**: Helmet, CORS
- 📝 **Logging**: Pino
- 🐳 **Docker** ready (multi-stage build)
- 📄 **Pagination** support

## Project Structure

```
├── docker/
│   └── entrypoint.sh
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── index.ts
│   │   └── logger.ts
│   ├── controllers/
│   │   ├── index.ts
│   │   ├── roleController.ts
│   │   └── userController.ts
│   ├── middlewares/
│   │   ├── errorHandler.ts
│   │   ├── index.ts
│   │   └── validate.ts
│   ├── routes/
│   │   ├── index.ts
│   │   ├── roleRoutes.ts
│   │   └── userRoutes.ts
│   ├── services/
│   │   ├── index.ts
│   │   ├── roleService.ts
│   │   └── userService.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── pagination.ts
│   │   └── schemas.ts
│   ├── app.ts
│   └── server.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── docker-compose.override.yml
├── docker-compose.yml
├── Dockerfile
├── Dockerfile.dev
├── package.json
├── README.md
└── tsconfig.json
```

## Quick Start

### Prerequisites

- Node.js 20+
- MySQL 8.0+ (or use Docker)
- npm or yarn

### Local Development

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Start MySQL (Docker):**
   ```bash
   docker run -d --name mysql-dev \
     -e MYSQL_ROOT_PASSWORD=rootpassword \
     -e MYSQL_DATABASE=api_db \
     -p 3306:3306 \
     mysql:8.0
   ```

4. **Run migrations:**
   ```bash
   npm run prisma:migrate:dev
   ```

5. **Seed database (optional):**
   ```bash
   npm run prisma:seed
   ```

6. **Start development server:**
   ```bash
   npm run dev
   ```

### Docker Production

1. **Configure environment:**
   ```bash
   cp .env.example .env
   # Set production values
   ```

2. **Build and run:**
   ```bash
   # Production (without override)
   docker-compose -f docker-compose.yml up -d --build
   
   # Development (with hot reload)
   docker-compose up -d --build
   ```

3. **View logs:**
   ```bash
   docker-compose logs -f api
   ```

## API Endpoints

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List users (paginated) |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create user |
| PATCH | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| POST | `/api/users/:id/roles` | Assign roles |
| DELETE | `/api/users/:id/roles/:roleId` | Remove role |

### Roles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/roles` | List roles |
| GET | `/api/roles/:id` | Get role by ID |
| POST | `/api/roles` | Create role |
| PATCH | `/api/roles/:id` | Update role |
| DELETE | `/api/roles/:id` | Delete role |

## Usage Examples

### Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

### List Users with Pagination
```bash
curl "http://localhost:3000/api/users?page=1&pageSize=10"
```

### Assign Roles to User
```bash
curl -X POST http://localhost:3000/api/users/1/roles \
  -H "Content-Type: application/json" \
  -d '{"roleIds": [1, 2]}'
```

### List Roles with Users
```bash
curl "http://localhost:3000/api/roles?includeUsers=true"
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate:dev` | Run migrations (dev) |
| `npm run prisma:migrate:deploy` | Run migrations (prod) |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run prisma:seed` | Seed database |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | development | Environment |
| `PORT` | 3000 | Server port |
| `DATABASE_URL` | - | MySQL connection string |
| `CORS_ORIGIN` | * | Allowed CORS origin |
| `LOG_LEVEL` | info | Logging level |

## License

ISC
