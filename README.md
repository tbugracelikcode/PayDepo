# Paydepo

**Paydepo** is a feature-rich e-commerce platform tailored for the Turkish tech market. It empowers distributors and individual sellers to list and sell electronics (RAM, processors, monitors, cables, etc.). Built with AI-enhanced tools, real-time stock tracking, and region-based warehouse logic, it's designed for modern, scalable commerce.

---

## 📈 Project Overview

- ✅ Monorepo: **Next.js 14** (frontend) + **.NET 8 Web API** (backend)
- ✅ Regional warehouse logic with prioritized stock deduction
- ✅ Real-time stock validation during cart & checkout
- ✅ Dynamic sidebar (Category > Group > SubGroup > Product)
- ✅ Smart search modal with autocomplete & breadcrumb results
- ✅ Product detail page shows stock info by region
- ✅ Persistent cart: localStorage + backend sync (`CartItems`)
- ✅ Dual user model: `CurrentAccountCards` (distributors) & `Users` (individuals)
- ✅ AI-assisted product creation (category prediction & image suggestion)
- ✅ Image uploads stored in `/global/images/products/{productId}/...` with overwrite logic
- ✅ Checkout flow: permission check (`isSalesPurchasePermitted`) + smart stock deduction
- ✅ Grouped order history with modal detail viewer
- ✅ Live notifications system (e.g., for orders, products)
- ✅ Responsive, animated, accessible UI with toasts, spinners, modals
- ✅ Git versioning with clean commit history

---

## 🧱 Technologies Used

### 🔹 Frontend
- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- Context API (cart management)
- Lucide Icons
- Framer Motion
- localStorage + API integration
- Reusable modals, spinners, toast system

### 🔹 Backend
- ASP.NET Core 8 Web API
- Entity Framework Core (Code-First)
- SQL Server
- Clean N-layer architecture
- Swagger (Swashbuckle)
- AI endpoints (category, image)
- GUID-based ID schema

---

## 📦 Key Modules

### 📦 Product & Inventory
- Hierarchy: `ProductCategories` → `ProductGroups` → `SubProductGroups` → `Products`
- Regional warehouses: `Warehouses`, `WarehouseLimits`
- Stock tracking: `GrandTotalStockMovements`, `ByDateStockMovements`
- Stock deduction: first from user's region, then from public warehouses

### 👤 User Management
- `CurrentAccountCards`: business/distributor accounts
- `Users`: individual consumers
- Registration features:
  - Phone masking, country & city selection
  - Auto company code: `{cityCode}-{last5TaxDigits}`
  - Currency selector dropdown
- Profile modal for editable info after login

### 🔔 Notifications (NEW)
- `Notifications` table linked to `CurrentAccountCardId` or `UserId`
- Unread count shown in navbar
- Dropdown shows recent unread messages
- Full notification page:
  - Message + read status
  - “Mark as read” button updates DB
  - Timestamp (localized)

### 🛒 Cart & Checkout
- `CartContext`: `addToCart`, `updateQuantity`, `clear`, `purchase`
- Backend `CartItems` table stores per-user cart
- Quantity controls enforce stock limits
- Checkout process:
  - Validates stock
  - Region-prioritized deduction
  - Inserts `OrderHistories` (one per product, grouped by order code)
  - Modal warning if another user buys out-of-stock items

### 📋 Order History
- Grouped by `orderCode` (e.g. `12DDMMYYYYHHABC`)
- Card-style layout
- Detail modal includes:
  - Product image, name, price, quantity
- Clicking product image redirects to product detail

### 🔍 Smart Search
- Navbar input with debounce + autocomplete
- Matches: products, categories, groups, sub-groups
- Modal shows breadcrumb-style suggestions
- `/search` page displays results in grid view

### ➕ Product Creation
- Restricted to `isSalesPurchasePermitted === true` distributors
- AI suggests category → group → subgroup
- Optional image upload
- Backend auto-generates top/bottom price limits
- Old images auto-deleted on overwrite

---

## 🎨 UI/UX Features

- Dual-row navbar: logo, search, cart, user
- Hoverable sidebar hierarchy
- Modal-based order/product/detail views
- Product detail: dynamic stock by region
- “Add to cart” disabled if out of stock
- Live notification bell with dropdown
- Fully responsive layout
- Transitions, shadows, gradients, iconography
- Toasts, spinners, animations (Framer Motion)

---

## 🔜 Coming Soon

- [x] Notification system UI ✅
- [x] Grouped order history with modal ✅
- [ ] Admin dashboard (sales stats, product approvals)
- [ ] Multilingual support (i18n)
- [ ] Payment gateway (Iyzico or Stripe)
- [ ] Product reviews and star ratings
- [ ] Email notifications for orders and updates

---

## 🚀 Development Setup

### Prerequisites
- Node.js 18+
- .NET 8 SDK
- SQL Server (or LocalDB)

### Backend Setup

```bash
cd PaydepoAPI
# Adjust connection string in appsettings.json
dotnet ef database update
dotnet run
```

### Frontend Setup

```bash
cd paydepo-frontend
npm install
npm run dev
```

---

## 🪪 License

This project is proprietary and not publicly licensed. All rights reserved by the Paydepo development team.