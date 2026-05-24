# Implementation Walkthrough

The **Smart Offer Slot Booking System** is a full-stack booking engine built using **.NET 8 Web API** and **React (Vite + TypeScript + Tailwind CSS v4)**. It incorporates strict business rules (atomic slot capacity updates, customer booking limits, live expiry countdown clocks, and custom slot generation).

To ensure instant preview capabilities, the frontend includes a **Local Storage Mock Database Fallback** that automatically takes over if the backend database is offline.

---

## Directory Structure

Here is the clean separation of code inside the workspace:

```text
/project for unstop comp
├── backend/                  # .NET 8 Web API
│   ├── Controllers/          # REST API endpoints (Auth, Offers, Slots, Bookings, Dashboard)
│   ├── Data/                 # AppDbContext, Migrations, and SQL Seed Scripts
│   ├── DTOs/                 # Request/Response data transfer contracts (OfferDto, BookingDto)
│   ├── Models/               # Core Entity Schemas & Enums (Business, Offer, OfferSlot, Booking)
│   ├── Services/             # Business Logic Layer (Atomic Booking Services)
│   ├── Program.cs            # CORS, JWT Auth, Swagger configuration
│   └── backend.csproj        # MSBuild configuration
│
└── frontend/                 # React with Vite & TypeScript
    ├── src/
    │   ├── components/       # Shared UI components (CountdownTimer.tsx)
    │   ├── context/          # Theme (Light/Dark) & Auth (Session) contexts
    │   ├── pages/            # 8 Screen panels (Dashboard, CreateOffer, PublicListing, etc.)
    │   ├── services/         # API Service client (api.ts) with localStorage CRUD fallback
    │   ├── App.tsx           # Layout, header, and state-based page router
    │   ├── index.css         # Tailwind v4 directives and CSS theme overrides
    │   └── main.tsx          # Root React bootstrapping
    ├── vite.config.ts        # Vite compiler configurations
    ├── tsconfig.json         # TypeScript configuration
    └── package.json          # Dependency manifests (Vite, React 19, Lucide, Tailwind v4)
```

---

## Technical Features Detail

### 1. Database & Migrations (EF Core)
* **PostgreSQL / SQL Server Ready**: The entity models map to physical tables using EF Core annotations.
* **SQL Seed File**: Located in `backend/Data/seed.sql`, containing raw queries to initialize businesses, admin users, active offers, and capacity slots.
* **Atomic Transactions**: Booking creation locks the `OfferSlot` row or updates it atomically to prevent over-allocation under concurrent user requests.

### 2. Business Rules Implementations
* **Statuses & Enums**: Defined exactly as mandated:
  * `OfferStatus`: Draft, Active, Paused, Expired, Cancelled
  * `SlotStatus`: Available, Full, Closed, Expired, Cancelled
  * `BookingStatus`: Pending, Confirmed, Cancelled, Completed, No Show
* **Fraud & Double Booking Limit**: Checks if `Bookings.Count(b => b.OfferId == id && b.Phone == phone && b.Status != Cancelled) >= Offer.MaxBookingPerCustomer`. If true, rejects booking.
* **Slot Generation Config**: The `CreateOffer` page allows batch generating slots. Specifying a list of times (e.g. `12:00, 15:00, 19:00`), slot duration (e.g., `2` hours), and seats capacity (e.g. `10`) dynamically projects daily slots over the offer validity date range.

### 3. Frontend Features (Tailwind CSS v4 + React)
* **Dynamic Dark/Light Mode**: Styled using global body transition triggers and class controls.
* **Digital Expiry Countdown Clocks**: Driven by client-side standard timers that tick down to 00:00:00.
* **Native CSV Exports**: Located on the admin booking panel, converting reservations array into CSV blobs for immediate downloads.
* **Zero-Friction Routing**: State-based router inside `App.tsx` avoids React-Router versioning breaks and supports seamless transitions.

---

## Verification & Launch Instructions

### A. Run Frontend immediately (Local Mock Mode)
Since the API client has a built-in network failure fallback, you can run and interact with all 8 pages without running the backend:

1. Open a terminal in `frontend/`
2. Run development server:
   ```powershell
   npm run dev
   ```
3. Open the browser link (usually `http://localhost:5173`)
4. Access the **Admin Access** panel using the demo credentials:
   * **Email**: `admin@booking.com`
   * **Password**: `Admin@123`

### B. Run Backend API
1. Open a terminal in `backend/`
2. Build and run the web server:
   ```powershell
   dotnet run
   ```
3. Open Swagger documentation at `http://localhost:5000/swagger` to inspect endpoints.
