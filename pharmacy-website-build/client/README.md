# Kandy Pharmacy - Client (Frontend)

Next.js frontend application for Kandy Pharmacy e-commerce website.

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Auth0 account

## Environment Setup

Create a `.env.local` file in the client directory:

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Auth0 Configuration (Customer Authentication)
NEXT_PUBLIC_AUTH0_DOMAIN=your-auth0-domain.auth0.com
NEXT_PUBLIC_AUTH0_CLIENT_ID=your-auth0-client-id
NEXT_PUBLIC_AUTH0_AUDIENCE=your-api-audience

# Auth0 Configuration (Admin Authentication) - Optional separate tenant
NEXT_PUBLIC_ADMIN_AUTH0_DOMAIN=your-admin-auth0-domain.auth0.com
NEXT_PUBLIC_ADMIN_AUTH0_CLIENT_ID=your-admin-auth0-client-id
NEXT_PUBLIC_ADMIN_AUTH0_AUDIENCE=your-admin-api-audience
```

## Auth0 Setup

### 1. Create Auth0 Application

1. Go to [Auth0 Dashboard](https://manage.auth0.com/)
2. Create a new **Single Page Application**
3. Configure the following URLs:
   - **Allowed Callback URLs**: `http://localhost:3000, http://localhost:3000/admin/callback`
   - **Allowed Logout URLs**: `http://localhost:3000, http://localhost:3000/admin/login`
   - **Allowed Web Origins**: `http://localhost:3000`

### 2. Create Auth0 API

1. Go to **Applications > APIs**
2. Create a new API with identifier (audience): `https://kandy-pharmacy-api`
3. Enable RBAC and Add Permissions in Access Token

### 3. Enable Cross-Origin Authentication

1. Go to **Settings > Advanced**
2. Enable "Cross-Origin Authentication"
3. Add `http://localhost:3000` to allowed origins

## Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm start
```

## Project Structure

```
client/
├── app/                    # Next.js App Router pages
│   ├── admin/              # Admin panel pages
│   │   ├── dashboard/      # Admin dashboard
│   │   ├── products/       # Product management
│   │   ├── orders/         # Order management
│   │   ├── prescriptions/  # Prescription verification
│   │   ├── users/          # User management
│   │   ├── sales/          # Sales analytics
│   │   └── messages/       # Contact messages
│   ├── services/           # Product category pages
│   ├── about/              # About page
│   ├── contact/            # Contact page
│   └── upload-prescription/# Prescription upload
├── components/             # React components
│   ├── admin/              # Admin-specific components
│   └── ui/                 # shadcn/ui components
├── contexts/               # React contexts (Cart)
├── hooks/                  # Custom hooks (Auth, Admin Auth)
├── lib/                    # Utilities and API client
└── public/                 # Static assets
```

## Available Scripts

| Command      | Description              |
| ------------ | ------------------------ |
| `pnpm dev`   | Start development server |
| `pnpm build` | Build for production     |
| `pnpm start` | Start production server  |
| `pnpm lint`  | Run ESLint               |

## Features

### Customer Pages

- **Home**: Landing page with featured products
- **Services**: Browse products by category
- **Upload Prescription**: Submit prescriptions for verification
- **Cart**: Shopping cart with checkout
- **Profile**: User profile management

### Admin Pages

- **Dashboard**: Overview statistics
- **Products**: Add, edit, delete products
- **Orders**: View and update order status
- **Prescriptions**: Approve/reject prescriptions
- **Users**: Manage customer accounts
- **Sales**: Sales analytics and reports
- **Messages**: View contact form submissions

## Styling

This project uses:

- **Tailwind CSS** for utility-first styling
- **shadcn/ui** for pre-built accessible components
- Custom theme with pharmacy brand colors (teal/green)

## Authentication Flow

1. Users click "Login" or "Sign Up"
2. Auth0 universal login page opens
3. After authentication, user is redirected back
4. JWT token is stored and used for API requests
5. User profile is synced with backend database

## API Integration

All API calls go through the `api` service in `lib/api.ts`. The service handles:

- Authentication headers
- Error handling
- Type-safe responses

Example:

```typescript
import { api } from "@/lib/api";

// Get products
const products = await api.getProducts();

// Create order (authenticated)
const token = await getAccessToken();
const order = await api.createOrder(items, token);
```
