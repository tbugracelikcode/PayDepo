# Paydepo

Paydepo is a full-featured e-commerce platform tailored for the Turkish technology market. It empowers distributors and small vendors to list and manage technology products such as RAM, processors, monitors, cables, and more. The system supports comprehensive inventory tracking, stock movement between warehouses, user management, and sales flow.

---

## 📈 Project Highlights

- ✅ Multi-layer monorepo with **Next.js** frontend and **.NET 8 Web API** backend
- ✅ Complete stock and warehouse management system
- ✅ Fully functional cart system with stock validation
- ✅ Dynamic category > group > sub-group > product sidebar
- ✅ Search modal with autocomplete and hierarchical results
- ✅ Product detail pages with stock info and add-to-cart
- ✅ Cart stored in database and localStorage
- ✅ User registration and login
- ✅ Mobile-responsive, animated and accessible UI
- ✅ GitHub integrated with commit history

---

## 🧱 Technologies Used

### Frontend (Next.js - `paydepo-web`)

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Context API (Cart)
- Framer Motion (animations)
- Lucide React (icons)
- LocalStorage + DB sync for persistence
- Global loading spinner and modal system

### Backend (ASP.NET Core - `PaydepoAPI`)

- .NET 8 Web API
- Entity Framework Core (Code First)
- MS SQL Server
- Swagger (Swashbuckle)
- Guid-based IDs
- Clean Architecture (N-layered structure)

---

## 📦 Modules Overview

### 📦 Inventory & Stock

- `ProductCategories` → `ProductGroups` → `SubProductGroups` → `Products`
- `Brands`, `Warehouses`, `WarehouseLimits`
- `GrandTotalStockMovements`, `ByDateStockMovements`
- Stock consumption logic on order (FIFO-like by warehouse priority)

### 👤 User Management

- `CurrentAccountCards` for user/customer storage
- Registration form with masked fields and dynamic dropdowns
- Automatic customer `Code` generation: `{city-plate}-{last5(taxNumber)}`
- Modal-based user info view & edit in Navbar
- Validation and update with redirect to login

### 🛒 Cart System

- CartContext + CartItems API integration
- Quantity increment/decrement with live stock check
- UI modal for out-of-stock during checkout
- Stock is consumed upon purchase
- Persistent cart storage (localStorage + backend DB)

### 🔍 Smart Search

- Real-time search modal with debounce
- Matching on product, category, group, sub-group
- Breadcrumb-based results with links

---

## 🧭 UI / UX Features

- Responsive layout with sticky Navbar & collapsible Sidebar
- Sidebar with category > group > sub-group flow
- Sub-group hover → show products in modal on right
- User avatar with dropdown: info modal, orders, logout
- Global route change spinner
- Clean form layouts with validation messages

---

## ⏭️ Upcoming Features

- [ ] Order history
- [ ] Admin dashboard
- [ ] Internationalization (i18n)
- [ ] Payment gateway integration (iyzico or Stripe)
- [ ] Product reviews and ratings
- [ ] Email notifications

---

## 🧪 Local Development

### Prerequisites

- Node.js 18+
- .NET 8 SDK
- SQL Server / LocalDB

### Setup & Run Backend

```bash
cd PaydepoAPI
# Update appsettings.json with your connection string
dotnet ef database update
dotnet run
```

### Setup & Run Frontend

```bash
cd paydepo-web
cp .env.example .env.local
npm install
npm run dev
```

---

## 📃 License

MIT License — see `LICENSE` file for details.