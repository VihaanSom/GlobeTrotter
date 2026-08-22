# 🌍 GlobeTrotter — Full-Stack Travel Planning & Collaborative Itinerary Platform

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.21-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748?style=flat&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-v5-5A0EF8?style=flat&logo=daisyui&logoColor=white)](https://daisyui.com/)
[![Jest](https://img.shields.io/badge/Jest-29.7-C21325?style=flat&logo=jest&logoColor=white)](https://jestjs.io/)
[![DrawSQL](https://img.shields.io/badge/DrawSQL-Schema_Diagram-FF5722?style=flat)](https://drawsql.app/teams/goon-squad/diagrams/globetrotter)

**GlobeTrotter** is a modern, full-stack travel planning and collaborative itinerary platform. It empowers travelers to create multi-city trips, organize day-by-day activities, monitor real-time budgets and expenses, discover destinations via Google Places, share trips with friends with granular permissions (`VIEW`/`EDIT`), clone community itineraries, and manage the platform via a comprehensive Admin analytics dashboard.

---

## 📋 Table of Contents

- [✨ Key Features](#-key-features)
- [🏗️ System Architecture & Tech Stack](#️-system-architecture--tech-stack)
- [📁 Project Structure](#-project-structure)
- [🗄️ Database Schema & Data Model](#️-database-schema--data-model)
- [⚙️ Prerequisites & Environment Variables](#️-prerequisites--environment-variables)
- [🚀 Quick Start & Installation Guide](#-quick-start--installation-guide)
  - [1. Backend Setup](#1-backend-setup)
  - [2. Frontend Setup](#2-frontend-setup)
  - [3. Pre-Seeded Demo Accounts](#3-pre-seeded-demo-accounts)
- [📡 API Documentation](#-api-documentation)
- [🖥️ Frontend Pages & Routing](#️-frontend-pages--routing)
- [🧪 Testing & Quality Assurance](#-testing--quality-assurance)
- [📜 NPM Scripts Reference](#-npm-scripts-reference)
- [🔒 Security & Production Best Practices](#-security--production-best-practices)

---

## ✨ Key Features

### 🗺️ Multi-City Trip & Itinerary Builder
- **Multi-Stop Journeys**: Organize trips into sequential destinations (Stops) with arrival/departure dates, custom budgets, and drag-and-drop / sort-order reordering.
- **Granular Activity Scheduling**: Add activities per stop with start/end time slots, estimated costs, notes, and categorized tags (`SIGHTSEEING`, `FOOD`, `ADVENTURE`, `CULTURE`, `NIGHTLIFE`, `SHOPPING`, `CUSTOM`).
- **Trip Lifecycle States**: State machine transitions (`DRAFT` → `PLANNED` → `ACTIVE` → `COMPLETED`) with automated validation constraints.

### 📍 Google Places Proxy & Intelligent Caching
- **Places Autocomplete**: Instant search suggestions for global destinations and local points of interest.
- **Place Details & Nearby Search**: Fetch ratings, addresses, coordinates, and nearby attractions without exposing your Google Maps API key to the client.
- **Server-Side Caching**: Cached in PostgreSQL (`Place` model) to reduce Google Maps API billing overhead and accelerate response times.
- **Photo Binary Proxying**: Proxies Google Place Photos directly through `/api/places/photo`.

### 💰 Expense Tracking & Real-Time Budget Engine
- **Categorized Expenses**: Record expenses tagged by category (`TRANSPORT`, `STAY`, `FOOD`, `ACTIVITY`, `OTHER`) and optionally linked to specific stops.
- **Live Aggregation Engine**: Computes total budget vs. estimated costs vs. actual expenses with per-day breakdowns and over-budget alerts.

### 🤝 Collaboration & Public Sharing
- **Granular Trip Permissions**: Invite collaborators by email with explicit `VIEW` or `EDIT` permissions.
- **Public Share Links**: Generate unique Nanoid share slugs (`/shared/:slug`) for public viewing without requiring user authentication.
- **1-Click Community Cloning**: Deep copy any public itinerary into your own account (automatically duplicates stops and activities with reset IDs).

### 🌐 Community Feed & Destination Wishlist
- **Community Feed**: Discover public itineraries published by fellow globetrotters with instant search and status filtering.
- **Saved Places Wishlist**: Bookmark favorite cities and attractions directly to your profile.
- **Interactive Calendar View**: Multi-trip and itinerary visualization on an interactive timeline calendar.

### 👑 Admin Analytics Portal
- **Executive KPIs**: Real-time stats on total users, total trips, 30-day activity trends, and average trips per user.
- **Destination & Activity Insights**: Top popular cities and most planned activities.
- **User Management**: Search, filter, inspect trip counts, and promote/demote user roles (`USER` ↔ `ADMIN`).

### 🎨 Modern, Accessible UI/UX
- Built with **React 19**, **Tailwind CSS v4**, and **DaisyUI v5**.
- Light, Dark, and custom theme switching persisted in LocalStorage.
- Smooth animations powered by **Framer Motion (`motion`)** and interactive charts powered by **Recharts**.
- Fully responsive navigation with desktop top bar and mobile navigation drawer.

---

## 🏗️ System Architecture & Tech Stack

```
                                  ┌────────────────────────────────┐
                                  │   GlobeTrotter Frontend        │
                                  │   React 19 + Vite + Tailwind 4 │
                                  │   DaisyUI 5 + Zustand + Motion │
                                  └───────────────┬────────────────┘
                                                  │ HTTP / JSON
                                                  │ (JWT Bearer Auth)
                                                  ▼
                                  ┌────────────────────────────────┐
                                  │   GlobeTrotter Backend API     │
                                  │   Node.js + Express + Zod      │
                                  │   Helmet + Rate-Limit + CORS   │
                                  └───────┬──────────────┬─────────┘
                                          │              │
                    Prisma ORM (SQL)      │              │ External APIs
                                          ▼              ▼
                    ┌─────────────────────────┐  ┌─────────────────────────┐
                    │ PostgreSQL Database     │  │ Google Maps API         │
                    │ Users, Trips, Stops,    │  │ (Places, Nearby, Photo) │
                    │ Activities, Expenses,   │  ├─────────────────────────┤
                    │ Places, Shares, Saved   │  │ FreeImage.Host API      │
                    └─────────────────────────┘  │ (Image / Avatar Upload) │
                                                 └─────────────────────────┘
```

### Frontend Stack
| Category | Technologies |
|---|---|
| **Core Framework** | [React 19](https://react.dev/), [TypeScript 5.6](https://www.typescriptlang.org/), [Vite 8](https://vitejs.dev/) |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/), [DaisyUI v5](https://daisyui.com/), [@phosphor-icons/react](https://phosphoricons.com/) |
| **State Management** | [Zustand 5](https://github.com/pmndrs/zustand) (Modular stores: `auth`, `trip`, `theme`, `toast`, `ui`, `loading`) |
| **Routing & Guards** | [React Router DOM v7](https://reactrouter.com/) (Lazy loading, `AuthGuard`, `AdminGuard`, `AdminRestrictedUserRoute`) |
| **Animations & Charts** | [Motion (Framer Motion v13)](https://motion.dev/), [Recharts 3](https://recharts.org/) |
| **HTTP & Networking** | [Axios](https://axios-http.com/) (Custom interceptors for automatic JWT refresh & response unwrapping) |
| **Date & Form Utilities** | [date-fns v4](https://date-fns.org/), [react-datepicker](https://reactdatepicker.com/), [react-hot-toast](https://react-hot-toast.com/) |

### Backend Stack
| Category | Technologies |
|---|---|
| **Runtime & Framework** | [Node.js](https://nodejs.org/), [Express 4.21](https://expressjs.com/), [TypeScript 5.6](https://www.typescriptlang.org/) via [`tsx`](https://github.com/privatenumber/tsx) |
| **Database & ORM** | [PostgreSQL](https://www.postgresql.org/), [Prisma ORM 6.19](https://www.prisma.io/) |
| **Validation** | [Zod 3.23](https://zod.dev/) (Strict type validation middleware for body, query, and params) |
| **Authentication & Security** | [JSON Web Tokens (jsonwebtoken)](https://jwt.io/), [bcryptjs](https://github.com/dcodeIO/bcrypt.js), [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) |
| **External Integrations** | [@googlemaps/google-maps-services-js](https://github.com/googlemaps/google-maps-services-js), [FreeImage.Host API](https://freeimage.host/page/api) |
| **Testing** | [Jest 29](https://jestjs.io/), [ts-jest](https://kulshekhar.github.io/ts-jest/), [Supertest 7](https://github.com/ladjs/supertest) |

---

## 📁 Project Structure

```text
GlobeTrotter/
├── backend/
│   ├── docs/
│   │   └── schema.sql                  # Raw SQL schema reference
│   ├── prisma/
│   │   ├── schema.prisma               # Prisma data models, relations & enums
│   │   └── seed.ts                     # Comprehensive demo database seed script
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts                  # Zod-validated environment variables
│   │   ├── controllers/                # Request & response controllers
│   │   │   ├── admin.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── expenses.controller.ts
│   │   │   ├── places.controller.ts
│   │   │   ├── shared.controller.ts
│   │   │   ├── sharing.controller.ts
│   │   │   ├── stop-activities.controller.ts
│   │   │   ├── stops.controller.ts
│   │   │   ├── trips.controller.ts
│   │   │   └── users.controller.ts
│   │   ├── lib/
│   │   │   ├── google-maps.ts          # Google Maps API client wrapper
│   │   │   ├── image-upload.ts         # FreeImage.Host uploader & base64 handler
│   │   │   └── prisma.ts               # Global Prisma client singleton
│   │   ├── middleware/                 # Express middleware
│   │   │   ├── admin.middleware.ts     # Role-based ADMIN guard
│   │   │   ├── auth.middleware.ts      # JWT verification middleware
│   │   │   ├── error-handler.middleware.ts # Global standardized error handler
│   │   │   ├── rate-limiter.middleware.ts  # Express rate limiting
│   │   │   ├── trip-access.middleware.ts   # OWNER / EDIT / VIEW permission checker
│   │   │   └── validate.middleware.ts  # Zod schema validation middleware
│   │   ├── routes/                     # API route definitions & test suites
│   │   │   ├── admin.routes.ts         # /api/admin
│   │   │   ├── auth.routes.ts          # /api/auth
│   │   │   ├── expenses.routes.ts      # /api/trips/:tripId/expenses & budget
│   │   │   ├── places.routes.ts        # /api/places
│   │   │   ├── shared.routes.ts        # /api/shared (Public links & clone)
│   │   │   ├── sharing.routes.ts       # /api/trips/:tripId/shares
│   │   │   ├── stop-activities.routes.ts# /api/trips/:tripId/stops/:stopId/activities
│   │   │   ├── stops.routes.ts         # /api/trips/:tripId/stops
│   │   │   ├── trips.routes.ts         # /api/trips
│   │   │   ├── users.routes.ts         # /api/users
│   │   │   ├── index.ts                # Main API router & /api/health
│   │   │   └── *.test.ts               # Jest integration test suites
│   │   ├── schemas/                    # Zod validation schemas
│   │   ├── services/                   # Business logic and database operations
│   │   ├── types/                      # TypeScript definitions & ambient types
│   │   └── index.ts                    # Express application entrypoint
│   ├── .env                            # Backend environment configuration
│   ├── package.json                    # Backend dependencies & scripts
│   └── tsconfig.json                   # Backend TypeScript configuration
│
├── frontend/
│   ├── public/                         # Static web assets & icons
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/                 # AppShell, Navbar, PublicLayout, Route Guards
│   │   │   ├── shared/                 # Modals, Autocomplete, Filters, ThemeToggle
│   │   │   └── ui/                     # Atoms: Button, Card, Modal, Input, Avatar, etc.
│   │   ├── config/
│   │   │   └── env.ts                  # Frontend configuration & API URL
│   │   ├── features/                   # Domain-driven feature modules & pages
│   │   │   ├── admin/                  # AdminDashboardPage (KPIs & User Manager)
│   │   │   ├── auth/                   # LoginPage, SignUpPage, ForgotPasswordPage
│   │   │   ├── calendar/               # CalendarViewPage (Monthly & Weekly timelines)
│   │   │   ├── community/              # CommunityFeedPage (Public trip feed)
│   │   │   ├── errors/                 # NotFoundPage (404)
│   │   │   ├── explore/                # ExplorePage (Home dashboard & inspirations)
│   │   │   ├── profile/                # UserProfilePage & Saved Places Wishlist
│   │   │   ├── search/                 # SearchResultsPage
│   │   │   ├── shared/                 # SharedTripPage (Public shareable viewer)
│   │   │   └── trips/                  # TripListingPage, CreateTripPage, ItineraryBuilderPage, ItineraryViewPage
│   │   ├── lib/
│   │   │   └── utils.ts                # Date, currency, string formatting utilities
│   │   ├── services/                   # Axios API service clients
│   │   │   ├── apiClient.ts            # Configured Axios instance with token refresh
│   │   │   └── *.service.ts            # Endpoint-specific API callers
│   │   ├── stores/                     # Zustand state management stores
│   │   │   ├── authStore.ts            # Auth state, login, signup, user session
│   │   │   ├── tripStore.ts            # Active trip, stops, activities, expenses
│   │   │   ├── themeStore.ts           # Light / Dark / Custom theme switcher
│   │   │   ├── toastStore.ts           # Global notification toast messages
│   │   │   └── uiStore.ts              # Modal states, mobile drawer, sidebar
│   │   ├── types/                      # Frontend TypeScript models & response shapes
│   │   ├── App.tsx                     # Main Router & Route definitions
│   │   ├── index.css                   # Tailwind CSS v4 & custom glassmorphism styles
│   │   └── main.tsx                    # React DOM root entrypoint
│   ├── index.html                      # HTML root template
│   ├── package.json                    # Frontend dependencies & scripts
│   ├── tsconfig.json                   # Frontend TypeScript configuration
│   └── vite.config.ts                  # Vite build & plugin configuration
│
├── api_contracts.md                    # Detailed API contract specifications
└── README.md                           # Master project documentation
```

---

## 🗄️ Database Schema & Data Model

GlobeTrotter uses **PostgreSQL** managed through **Prisma ORM**.

> 📊 **Interactive Visual Schema Diagram**: View the complete interactive relational entity model on [DrawSQL (GlobeTrotter Diagram)](https://drawsql.app/teams/goon-squad/diagrams/globetrotter).

```mermaid
erDiagram
    User ||--o{ Trip : "owns"
    User ||--o{ TripShare : "shared_with"
    User ||--o{ SavedPlace : "saves"
    
    Trip ||--o{ Stop : "contains"
    Trip ||--o{ Expense : "tracks"
    Trip ||--o{ TripShare : "has_shares"
    
    Place ||--o{ Stop : "referenced_in"
    Place ||--o{ StopActivity : "location_for"
    Place ||--o{ SavedPlace : "saved_as"
    
    Stop ||--o{ StopActivity : "schedules"
    Stop ||--o{ Expense : "allocated_to"

    User {
        uuid id PK
        string email UK
        string passwordHash
        string firstName
        string lastName
        string avatarUrl
        Role role "USER | ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    Trip {
        uuid id PK
        uuid userId FK
        string title
        string description
        string coverImageUrl
        datetime startDate
        datetime endDate
        float totalBudget
        string currency
        TripVisibility visibility "PRIVATE | PUBLIC"
        string shareSlug UK
        TripStatus status "DRAFT | PLANNED | ACTIVE | COMPLETED"
        datetime createdAt
        datetime updatedAt
    }

    Stop {
        uuid id PK
        uuid tripId FK
        uuid placeId FK
        datetime arrivalDate
        datetime departureDate
        int sortOrder
        float budget
        string notes
    }

    StopActivity {
        uuid id PK
        uuid stopId FK
        uuid placeId FK
        string name
        ActivityCategory category "SIGHTSEEING | FOOD | ADVENTURE | CULTURE | NIGHTLIFE | SHOPPING | CUSTOM"
        datetime scheduledDate
        string startTime
        string endTime
        float estimatedCost
        string notes
    }

    Expense {
        uuid id PK
        uuid tripId FK
        uuid stopId FK
        ExpenseCategory category "TRANSPORT | STAY | FOOD | ACTIVITY | OTHER"
        string description
        float amount
        string currency
        datetime date
    }

    TripShare {
        uuid id PK
        uuid tripId FK
        uuid sharedWithUserId FK
        SharePermission permission "VIEW | EDIT"
    }

    Place {
        uuid id PK
        string googlePlaceId UK
        string name
        string formattedAddress
        string city
        string country
        float latitude
        float longitude
        string photoRef
        string[] types
        float rating
        int priceLevel
        datetime cachedAt
    }

    SavedPlace {
        uuid id PK
        uuid userId FK
        uuid placeId FK
    }
```

---

## ⚙️ Prerequisites & Environment Variables

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **PostgreSQL Database**: Local PostgreSQL instance, Docker container, or cloud database (e.g. Supabase, Neon, Railway).
- *(Optional)* **Google Maps API Key**: Enables live Google Places Autocomplete, Place Details, and Nearby attractions. If not supplied, pre-seeded dummy places can be used for development.
- *(Optional)* **FreeImage.Host API Key**: Enables client image and avatar hosting.

---

### Backend Environment (`backend/.env`)

Create a `.env` file in the `backend/` directory:

```ini
# PostgreSQL Connection URL
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/globetrotter?schema=public"

# JWT Authentication Secrets & Expirations
JWT_ACCESS_SECRET="super-secret-jwt-access-key-minimum-32-chars-long"
JWT_REFRESH_SECRET="super-secret-jwt-refresh-key-minimum-32-chars-long"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="7d"

# Server Configuration
PORT=3001
CORS_ORIGIN="http://localhost:5173"

# External API Integrations
GOOGLE_MAPS_API_KEY="AIzaSyYourGoogleMapsApiKey"
FREEIMAGE_API_KEY="6d207e02198a847aa98d0a2a901485a5"
```

| Variable | Type | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | `string` | **Required** | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | `string` | **Required** | Cryptographic secret for signing access tokens (min 10 chars) |
| `JWT_REFRESH_SECRET` | `string` | **Required** | Cryptographic secret for signing refresh tokens (min 10 chars) |
| `JWT_ACCESS_EXPIRY` | `string` | `15m` | Lifetime duration of access tokens (e.g. `15m`, `1h`) |
| `JWT_REFRESH_EXPIRY` | `string` | `7d` | Lifetime duration of refresh tokens (e.g. `7d`, `30d`) |
| `PORT` | `number` | `3001` | Express server HTTP listening port |
| `CORS_ORIGIN` | `string` | `http://localhost:3000` | Allowed client origin for CORS requests |
| `GOOGLE_MAPS_API_KEY`| `string` | `dummy_key_for_dev` | Google Maps Platform API key |
| `FREEIMAGE_API_KEY` | `string` | **Required** | FreeImage.Host API key for base64 image hosting |

---

## 🚀 Quick Start & Installation Guide

### 1. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Push the Prisma schema to create the PostgreSQL tables
npm run db:push

# (Alternative) Run Prisma migrations
# npm run db:migrate

# Seed the database with comprehensive demo users, trips, places, and activities
npm run db:seed

# Start the development server (with hot reload via tsx watch)
npm run dev
```

The backend server will start on: **`http://localhost:3001`**  
Check the health status: **`http://localhost:3001/api/health`**

---

### 2. Frontend Setup

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

The frontend web application will start on: **`http://localhost:5173`**

---

### 3. Pre-Seeded Demo Accounts

The database seed (`npm run db:seed`) generates real-world travel itineraries, realistic expenses, multi-stop schedules, and the following accounts (all use the same password):

| Role | Email | Password | Details |
|---|---|---|---|
| 👑 **ADMIN** | `admin@globetrotter.com` | `Password123!` | Full access to Admin Dashboard, Analytics KPIs, and User Role Management |
| 🧳 **USER** | `john.doe@example.com` | `Password123!` | Active "Grand Tour of Japan" & "Tokyo Neon Lights" trips |
| 🧳 **USER** | `emma.wilson@example.com`| `Password123!` | Planned "Amalfi Coast Getaway" & completed "Relaxing in Bali" trips |
| 🧳 **USER** | `raj.patel@example.com` | `Password123!` | Completed "Spring in Paris" trip with detailed expenses |
| 🧳 **USER** | `mia.chen@example.com` | `Password123!` | Active collaborator on shared trips |

---

## 📡 API Documentation

### Standard Response Envelopes

#### ✅ Success Response
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45
  }
}
```

#### ❌ Error Response
```json
{
  "success": false,
  "message": "Detailed error description",
  "errors": ["Optional field validation errors"]
}
```

---

### Endpoints Overview

#### 🔑 Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/signup` | Public | Register new user account with email, password, and name |
| `POST` | `/api/auth/login` | Public | Authenticate user; returns access token, refresh token, and profile |
| `POST` | `/api/auth/refresh` | Public | Exchange refresh token for new access & refresh token pair |

#### 🧳 Trips (`/api/trips`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips` | Bearer | Create a new trip itinerary |
| `GET` | `/api/trips` | Bearer | List user's trips with pagination, search, status, and sorting filters |
| `GET` | `/api/trips/:id` | Bearer | Get full trip details with nested stops, activities, expenses, and shares |
| `PATCH` | `/api/trips/:id` | Bearer (`EDIT`) | Update trip metadata (title, dates, budget, description, cover image) |
| `PATCH` | `/api/trips/:id/status` | Bearer (`OWNER`)| Update trip status (`DRAFT`, `PLANNED`, `ACTIVE`, `COMPLETED`) |
| `PATCH` | `/api/trips/:id/visibility`| Bearer (`OWNER`)| Update trip visibility (`PRIVATE`, `PUBLIC`) |
| `DELETE`| `/api/trips/:id` | Bearer (`OWNER`)| Hard delete trip and cascade delete all stops, activities, expenses |

#### 📍 Stops (`/api/trips/:tripId/stops`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips/:tripId/stops` | Bearer (`EDIT`) | Add a destination stop (automatically links or creates `Place`) |
| `PATCH` | `/api/trips/:tripId/stops/:id`| Bearer (`EDIT`) | Update stop dates, budget, or notes |
| `DELETE`| `/api/trips/:tripId/stops/:id`| Bearer (`EDIT`) | Delete stop and cascade delete its scheduled activities |
| `PATCH` | `/api/trips/:tripId/stops/reorder`| Bearer (`EDIT`)| Reorder itinerary stops by providing sorted array of IDs |

#### 🎯 Stop Activities (`/api/trips/:tripId/stops/:stopId/activities`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips/:tripId/stops/:stopId/activities` | Bearer (`EDIT`) | Add activity to stop with time slot and category |
| `PATCH` | `/api/trips/:tripId/stops/:stopId/activities/:id`| Bearer (`EDIT`) | Update activity time, cost, category, or notes |
| `DELETE`| `/api/trips/:tripId/stops/:stopId/activities/:id`| Bearer (`EDIT`) | Delete activity |

#### 💵 Expenses & Budget (`/api/trips/:tripId/expenses` & `/budget`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips/:tripId/expenses` | Bearer (`EDIT`) | Record a trip expense with category and amount |
| `GET` | `/api/trips/:tripId/expenses` | Bearer (`VIEW`) | List paginated expenses for a trip |
| `PATCH` | `/api/trips/:tripId/expenses/:id`| Bearer (`EDIT`) | Update an existing expense |
| `DELETE`| `/api/trips/:tripId/expenses/:id`| Bearer (`EDIT`) | Delete an expense |
| `GET` | `/api/trips/:tripId/budget` | Bearer (`VIEW`) | Get computed budget summary, category breakdown & per-day costs |

#### 🤝 Collaboration & Sharing (`/api/trips/:tripId/shares` & `/api/shared`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/trips/:tripId/shares` | Bearer (`OWNER`)| Share trip with another user by email (`VIEW` or `EDIT`) |
| `GET` | `/api/trips/:tripId/shares` | Bearer (`OWNER`)| List all collaborators with access to the trip |
| `DELETE`| `/api/trips/:tripId/shares/:id`| Bearer (`OWNER`)| Revoke collaborator access |
| `GET` | `/api/trips/shared-with-me` | Bearer | List trips that have been shared with the logged-in user |
| `GET` | `/api/shared/:slug` | Public | Retrieve public trip details via share slug |
| `POST` | `/api/shared/:slug/copy` | Bearer | Deep clone a public trip into the logged-in user's account |

#### 🔍 Places & Google Maps Proxy (`/api/places`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/places/autocomplete` | Bearer | Autocomplete search for cities, regions, and attractions |
| `GET` | `/api/places/:googlePlaceId` | Bearer | Get place details (cached in PostgreSQL) |
| `GET` | `/api/places/nearby` | Bearer | Search nearby attractions/restaurants by place ID and type |
| `GET` | `/api/places/photo` | Bearer | Proxy Google Place photos securely |

#### 👤 Users & Wishlist (`/api/users`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/users/me` | Bearer | Get authenticated user profile |
| `PATCH` | `/api/users/me` | Bearer | Update user profile (name, avatar with base64 cloud upload) |
| `DELETE`| `/api/users/me` | Bearer | Delete account and cascade delete all personal data |
| `POST` | `/api/users/me/saved-places` | Bearer | Bookmark a place to personal saved wishlist |
| `GET` | `/api/users/me/saved-places` | Bearer | List all saved places |
| `DELETE`| `/api/users/me/saved-places/:placeId` | Bearer | Remove place from wishlist |

#### 👑 Admin Management (`/api/admin`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/analytics` | Bearer (`ADMIN`)| Platform KPIs: user counts, trip trends, top cities, top activities |
| `GET` | `/api/admin/users` | Bearer (`ADMIN`)| Paginated user list with trip counts and search |
| `PATCH` | `/api/admin/users/:id/role` | Bearer (`ADMIN`)| Promote or demote user role (`USER` / `ADMIN`) |

#### 🩺 System Health (`/api/health`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Check API and PostgreSQL database connectivity status |

---

## 🖥️ Frontend Pages & Routing

All routes are fully configured in [`App.tsx`](frontend/src/App.tsx) with lazy loading and granular route guards:

| Route Path | Page Component | Guard / Access Level | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Email and password login |
| `/signup` | `SignUpPage` | Public | User registration |
| `/forgot-password` | `ForgotPasswordPage` | Public | Password recovery flow |
| `/shared/:slug` | `SharedTripPage` | Public | View public trip with 1-click clone action |
| `/` | `ExplorePage` | Authenticated (User) | Dashboard with quick actions, ongoing trips & inspiration |
| `/trips` | `TripListingPage` | Authenticated (User) | Manage user's personal and shared trips with status filters |
| `/trips/new` | `CreateTripPage` | Authenticated (User) | Step-by-step new trip creation wizard |
| `/trips/:tripId/itinerary` | `ItineraryBuilderPage` | Authenticated (User) | Visual itinerary builder: add stops, reorder, plan activities |
| `/trips/:tripId` | `ItineraryViewPage` | Authenticated (User) | Comprehensive trip view with expenses, timeline & sharing |
| `/calendar` | `CalendarViewPage` | Authenticated (User) | Monthly and weekly trip calendar visualization |
| `/community` | `CommunityFeedPage` | Authenticated (User) | Browse, search, and clone public itineraries |
| `/search` | `SearchResultsPage` | Authenticated (User) | Global search for destinations, trips, and activities |
| `/profile` | `UserProfilePage` | Authenticated (User) | User profile settings, avatar upload, and saved places |
| `/admin` | `AdminDashboardPage`| Authenticated (`ADMIN`)| Business analytics, platform statistics & user manager |
| `*` | `NotFoundPage` | Public | Custom 404 error page |

---

## 🧪 Testing & Quality Assurance

GlobeTrotter comes with end-to-end integration test suites for the backend using **Jest**, **ts-jest**, and **Supertest**.

### Running Backend Tests

```bash
cd backend

# Run all test suites
npm test

# Run a specific test suite (e.g. Trips API)
npx jest src/routes/trips.test.ts

# Run tests in watch mode
npx jest --watch
```

### Backend Test Coverage Areas:
- **`auth.test.ts`**: User registration, login, JWT validation, token refresh, duplicate email checks.
- **`trips.test.ts`**: Trip CRUD, status state-machine transitions, visibility checks, date range validation.
- **`stops.test.ts`**: Stop creation, Google Place upsertion, stop date validation, reordering logic.
- **`stop-activities.test.ts`**: Activity scheduling, category tagging, time slot conflict checks.
- **`expenses.test.ts`**: Expense recording, category summation, real-time budget calculation.
- **`sharing.test.ts`**: Collaborator invitations, permission enforcement (`VIEW` vs `EDIT`), public slug access, trip cloning.
- **`places.test.ts`**: Autocomplete proxy, place caching, nearby search, photo proxying.
- **`users.test.ts`**: Profile updates, password protection, saved places wishlist.
- **`admin.test.ts`**: Admin middleware protection, analytics calculations, user role elevation.

### Frontend Quality & Type-Checking

```bash
cd frontend

# Run Oxlint linter
npm run lint

# Run TypeScript type check and build bundle
npm run build
```

---

## 📜 NPM Scripts Reference

### Backend Scripts (`backend/package.json`)
```bash
npm run dev         # Starts backend with tsx hot-reloading (src/index.ts)
npm run build       # Compiles TypeScript to dist/
npm run start       # Runs compiled production server (node dist/index.js)
npm run db:push     # Synchronizes Prisma schema directly with the database
npm run db:migrate  # Creates and applies Prisma migrations
npm run db:studio   # Opens Prisma Studio GUI in the browser to inspect tables
npm run db:seed     # Executes the comprehensive database seed script
npm run test        # Runs Jest test suites
```

### Frontend Scripts (`frontend/package.json`)
```bash
npm run dev         # Starts Vite dev server (http://localhost:5173)
npm run build       # Type checks with tsc and builds production bundle
npm run lint        # Runs oxlint fast code linter
npm run preview     # Previews the production build locally
```

---

## 🔒 Security & Production Best Practices

1. **Token Storage & Rotation**:
   - Access tokens are short-lived (`15m`).
   - Refresh tokens are long-lived (`7d`) and can be securely rotated.
   - Axios client includes automatic request retries with token refresh interceptors.
2. **API Key Protection**:
   - Google Maps API keys and FreeImage keys are stored strictly in the backend `.env`.
   - All Google Maps and Photo requests are proxied via Express endpoints to prevent frontend credential exposure.
3. **Defense in Depth**:
   - **Helmet**: Sets secure HTTP response headers (HSTS, CSP, X-Frame-Options).
   - **express-rate-limit**: Throttles brute force attempts on authentication and public routes.
   - **Zod Validation**: Validates and sanitizes every incoming request payload before passing it to controllers.
   - **Database Cascades**: Foreign key constraints ensure clean deletion of nested stops, activities, expenses, and shares when a trip or user is deleted.

---

## 👥 Authors & Acknowledgments

- **GlobeTrotter Team**
- Built with [React](https://react.dev/), [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/), [DaisyUI](https://daisyui.com/), [Node.js](https://nodejs.org/), [Express](https://expressjs.com/), and [Prisma](https://www.prisma.io/).
