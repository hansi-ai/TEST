# Kandy Pharmacy Website

A full-stack pharmacy e-commerce application with prescription management, built with Next.js and NestJS.

## Project Structure

```
pharmacy-website-build/
├── client/          # Next.js frontend application
├── server/          # NestJS backend API
```

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- PostgreSQL database (or Supabase)
- Auth0 account (for authentication)
- Cloudinary account (for image uploads)

### 1. Clone and Install Dependencies

```bash
# Install client dependencies
cd client
pnpm install

# Install server dependencies
cd ../server
pnpm install
```

### 2. Environment Setup

See the README files in each directory:

- [Client Setup](./client/README.md)
- [Server Setup](./server/README.md)

### 3. Start Development Servers

```bash
# Terminal 1 - Start backend (from server directory)
cd server
pnpm run start:dev

# Terminal 2 - Start frontend (from client directory)
cd client
pnpm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api
- **Admin Panel**: http://localhost:3000/admin

## Features

### Customer Features

- Browse products by category (Prescription Drugs, Wellness, Baby Care, Medical Devices)
- Upload prescriptions for verification
- Shopping cart and checkout
- Order tracking
- User profile management
- Notifications for prescription approvals and order updates

### Admin Features

- Dashboard with real-time statistics
- Product management (CRUD)
- Order management and status updates
- Prescription verification and approval
- User management
- Sales analytics
- Message/contact form management

## Tech Stack

### Frontend

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Auth0 for authentication

### Backend

- NestJS
- Prisma ORM
- PostgreSQL
- JWT authentication
- Cloudinary for image storage

## License

Private - All rights reserved
