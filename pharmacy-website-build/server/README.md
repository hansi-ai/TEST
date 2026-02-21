# Kandy Pharmacy - Server (Backend API)

NestJS backend API for Kandy Pharmacy e-commerce website.

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- PostgreSQL database (local or Supabase)
- Auth0 account
- Cloudinary account

## Environment Setup

Create a `.env` file in the server directory:

```env
# Database (PostgreSQL)
DATABASE_URL="postgresql://username:password@host:port/database?schema=public"
DIRECT_URL="postgresql://username:password@host:port/database?schema=public"

# Auth0 Configuration
AUTH0_DOMAIN=your-auth0-domain.auth0.com
AUTH0_AUDIENCE=https://kandy-pharmacy-api

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Server Configuration
PORT=4000
```

## Database Setup

### Option 1: Supabase (Recommended)

1. Create a project at [Supabase](https://supabase.com/)
2. Go to **Settings > Database**
3. Copy the connection strings:
   - **DATABASE_URL**: Use the "Connection pooling" URL (port 6543)
   - **DIRECT_URL**: Use the "Direct connection" URL (port 5432)

### Option 2: Local PostgreSQL

1. Install PostgreSQL
2. Create a database: `createdb kandy_pharmacy`
3. Update `.env` with local connection string

### Run Migrations

```bash
# Generate Prisma client
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# (Optional) Seed the database
pnpm prisma db seed
```

## Cloudinary Setup

1. Create account at [Cloudinary](https://cloudinary.com/)
2. Go to **Dashboard** to find your credentials
3. Add credentials to `.env` file

## Installation

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm prisma generate

# Run database migrations
pnpm prisma migrate dev

# Start development server
pnpm run start:dev

# Build for production
pnpm run build

# Start production server
pnpm run start:prod
```

## Project Structure

```
server/
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── migrations/         # Database migrations
│   └── seed.ts             # Database seeder
├── src/
│   ├── auth/               # Authentication (JWT, Guards)
│   ├── cloudinary/         # Image upload service
│   ├── messages/           # Contact messages module
│   ├── orders/             # Orders module
│   ├── prescriptions/      # Prescriptions module
│   ├── prisma/             # Prisma service
│   ├── products/           # Products module
│   ├── reviews/            # Reviews module
│   ├── stats/              # Admin statistics module
│   ├── users/              # Users module
│   ├── app.module.ts       # Root module
│   └── main.ts             # Application entry point
└── package.json
```

## API Endpoints

### Authentication

| Method | Endpoint                 | Description          |
| ------ | ------------------------ | -------------------- |
| POST   | `/api/auth/sync`         | Sync user from Auth0 |
| GET    | `/api/auth/me`           | Get current user     |
| GET    | `/api/auth/verify-admin` | Verify admin status  |

### Products

| Method | Endpoint            | Description            |
| ------ | ------------------- | ---------------------- |
| GET    | `/api/products`     | Get all products       |
| GET    | `/api/products/:id` | Get product by ID      |
| POST   | `/api/products`     | Create product (Admin) |
| PATCH  | `/api/products/:id` | Update product (Admin) |
| DELETE | `/api/products/:id` | Delete product (Admin) |

### Orders

| Method | Endpoint                 | Description                 |
| ------ | ------------------------ | --------------------------- |
| GET    | `/api/orders`            | Get all orders              |
| GET    | `/api/orders/:id`        | Get order by ID             |
| POST   | `/api/orders`            | Create order                |
| PATCH  | `/api/orders/:id/status` | Update order status (Admin) |

### Prescriptions

| Method | Endpoint                        | Description            |
| ------ | ------------------------------- | ---------------------- |
| GET    | `/api/prescriptions`            | Get all prescriptions  |
| GET    | `/api/prescriptions/:id`        | Get prescription by ID |
| POST   | `/api/prescriptions`            | Upload prescription    |
| PATCH  | `/api/prescriptions/:id/status` | Update status (Admin)  |

### Users (Admin)

| Method | Endpoint              | Description      |
| ------ | --------------------- | ---------------- |
| GET    | `/api/users`          | Get all users    |
| PATCH  | `/api/users/:id`      | Update user      |
| PATCH  | `/api/users/:id/role` | Update user role |
| DELETE | `/api/users/:id`      | Delete user      |

### Statistics (Admin)

| Method | Endpoint                           | Description           |
| ------ | ---------------------------------- | --------------------- |
| GET    | `/api/stats/dashboard`             | Dashboard stats       |
| GET    | `/api/stats/recent-orders`         | Recent orders         |
| GET    | `/api/stats/pending-prescriptions` | Pending prescriptions |
| GET    | `/api/stats/sales`                 | Sales statistics      |
| GET    | `/api/stats/top-products`          | Top selling products  |
| GET    | `/api/stats/recent-sales`          | Recent sales by date  |

## Database Schema

### Models

- **User**: Customer and admin accounts
- **Product**: Pharmacy products
- **Order**: Customer orders
- **OrderItem**: Order line items
- **Prescription**: Uploaded prescriptions
- **Review**: Product reviews
- **Message**: Contact form submissions
- **PharmacyReview**: General pharmacy reviews

### Enums

- **UserRole**: CUSTOMER, ADMIN, PHARMACIST
- **OrderStatus**: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
- **PrescriptionStatus**: PENDING, APPROVED, REJECTED

## Creating an Admin User

1. First, create a regular user account through the frontend
2. Then run the SQL to promote to admin:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Or use Prisma Studio:

```bash
pnpm prisma studio
```

## Available Scripts

| Command                      | Description                              |
| ---------------------------- | ---------------------------------------- |
| `pnpm start:dev`             | Start development server with hot reload |
| `pnpm build`                 | Build for production                     |
| `pnpm start:prod`            | Start production server                  |
| `pnpm prisma generate`       | Generate Prisma client                   |
| `pnpm prisma migrate dev`    | Run migrations (dev)                     |
| `pnpm prisma migrate deploy` | Run migrations (prod)                    |
| `pnpm prisma studio`         | Open Prisma Studio GUI                   |
| `pnpm prisma db seed`        | Seed the database                        |

## Security

- All authenticated routes require a valid JWT token
- Admin routes require both JWT and admin role verification
- Passwords are handled by Auth0 (not stored locally)
- File uploads are validated and stored in Cloudinary
