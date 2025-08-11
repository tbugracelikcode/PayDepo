# **PayDepo**

**PayDepo** is a feature-rich e-commerce platform designed for the Turkish technology market. Distributors and individual sellers can list and sell electronics (RAM, processors, monitors, cables, etc.).  
With AI-powered product creation, real-time stock tracking, and region-based warehouse prioritization, it delivers a modern and scalable commerce infrastructure.

---

## 📈 **Project Overview**

- **Monorepo**: **Next.js 14** (Frontend) + **.NET 8 Web API** (Backend)
- Regional warehouse logic with prioritized stock deduction
- Real-time stock validation during cart & checkout
- Dynamic category > group > subgroup > product sidebar
- Smart search modal (autocomplete + breadcrumb results)
- Product detail page with regional stock info
- Persistent cart with localStorage + backend sync (`CartItems`)
- Dual user model: `CurrentAccountCards` (distributors) & `Users` (individuals)
- AI-assisted product creation (category prediction + image suggestion)
- Product image upload with auto-update
- Checkout with regional stock priority
- Grouped order history with modal detail view
- Live notification system (orders, products, etc.)
- Responsive, animated, accessible UI (toasts, spinners, modals)
- Git versioning with clean commit history

---

## 🧱 **Technologies Used**

### 🔹 **Frontend**
- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- Context API (Cart management)
- Lucide Icons
- Framer Motion
- localStorage + API integration
- Reusable modals, spinners, toast system

### 🔹 **Backend**
- ASP.NET Core 8 Web API
- Entity Framework Core (Code-First)
- SQL Server
- Clean N-layer Architecture
- Swagger (Swashbuckle)
- AI endpoints (category, image)
- GUID-based ID schema

---

## 📦 **Key Modules**

### 📦 **Product & Inventory**
- Hierarchy: `ProductCategories` → `ProductGroups` → `SubProductGroups` → `Products`
- Regional warehouses: `Warehouses`, `WarehouseLimits`
- Stock tracking: `GrandTotalStockMovements`, `ByDateStockMovements`
- Stock deduction: first from user's region, then from other public warehouses

### 👤 **User Management**
- `CurrentAccountCards`: Business/distributor accounts
- `Users`: Individual consumers
- Registration features:
  - Phone masking, country & city selection
  - Auto company code: `{cityCode}-{last5TaxDigits}`
  - Currency selector dropdown
- Editable profile modal after login

### 🔔 **Notification System**
- `Notifications` table linked to a user or distributor
- Unread count in the navbar
- Dropdown for recent notifications
- Notification page:
  - Message + read status
  - “Mark as read” button
  - Localized timestamp

### 🛒 **Cart & Checkout**
- `CartContext`: add, update quantity, clear, purchase
- Backend `CartItems` table stores per-user cart
- Quantity limit enforces stock availability
- Checkout process:
  - Validates stock
  - Region-prioritized deduction
  - Inserts `OrderHistories` (one per product, grouped by order code)
  - Out-of-stock modal warning

### 📋 **Order History**
- Grouped by `orderCode` (e.g. `12DDMMYYYYHHABC`)
- Card layout
- Detail modal:
  - Product image, name, price, quantity
- Clicking product image opens product detail

### 🔍 **Smart Search**
- Navbar input with debounce
- Matches products, categories, groups, subgroups
- Modal with breadcrumb-style suggestions
- `/search` page with grid layout

### ➕ **Product Creation**
- Restricted to distributors with `isSalesPurchasePermitted === true`
- AI suggests category > group > subgroup
- Optional image upload
- Backend auto-generates price limits
- Old images auto-deleted on overwrite

---

## 🎨 **UI/UX Features**
- Dual-row navbar: logo, search, cart, user
- Hoverable sidebar
- Modal-based order/product/detail views
- Regional stock display
- “Add to cart” disabled if out of stock
- Live notification bell
- Fully responsive design with animations
- Toasts, spinners, Framer Motion effects

---

## 🔜 **Coming Soon**
- [x] Notification system ✅
- [x] Grouped order history ✅
- [ ] Admin panel (sales stats, product approvals)
- [ ] Multilingual support (i18n)
- [ ] Payment gateway (Iyzico / Stripe)
- [ ] Product reviews & ratings
- [ ] Email notifications

---

## 🚀 **Development Setup**

### Requirements
- Node.js 18+
- .NET 8 SDK
- SQL Server (or LocalDB)

### Backend

```bash
cd PayDepoAPI
# Set connection string in appsettings.json
dotnet ef database update
dotnet run
```

### Frontend

```bash
cd paydepo-frontend
npm install
npm run dev
```

---

## 🪪 **License**
This project is proprietary and not publicly licensed.  
All rights reserved by the PayDepo development team.
