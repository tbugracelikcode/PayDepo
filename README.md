# Paydepo

**Paydepo** is a feature-rich e-commerce platform tailored for the Turkish tech market. It enables distributors and individual sellers to list and sell electronic products (RAM, processors, monitors, cables, and more). With regional warehouse logic, user-based cart sync, AI-powered product classification, and a dynamic UI, it's built for modern commerce needs.

---

## 📈 Project Overview

- ✅ Monorepo architecture using **Next.js** (frontend) + **.NET 8 Web API** (backend)
- ✅ Regional warehouse logic with prioritized stock deduction
- ✅ Real-time stock control in cart and checkout flow
- ✅ Dynamic sidebar: Category > Group > SubGroup > Product
- ✅ Smart search modal with autocomplete & breadcrumb suggestions
- ✅ Product detail page with stock info based on user's region
- ✅ Persistent cart: localStorage + backend sync (`CartItems` table)
- ✅ Support for both corporate accounts (`CurrentAccountCards`) and individual users (`Users`)
- ✅ AI-assisted product creation UI (suggested categories + optional image upload)
- ✅ Image uploads stored in `/global/images/products/{productId}/...` (old image replaced automatically)
- ✅ Checkout logic: permission check (`isSalesPurchasePermitted`) + region-prioritized stock reduction
- ✅ Order history grouped by order code, with modal-based detail viewer
- ✅ Responsive, animated, accessible UI with toasts, modals, spinners
- ✅ Version-controlled with clean Git history

---

## 🧱 Technologies Used

- **Frontend**:
  - Next.js 14 (App Router)
  - React 18 + TypeScript
  - Tailwind CSS
  - Context API (for cart state)
  - Framer Motion
  - Lucide Icons
  - localStorage + backend DB synchronization
  - Global modals, spinners, toast messages

- **Backend**:
  - ASP.NET Core 8 Web API
  - Entity Framework Core (Code-First)
  - SQL Server
  - N-layer Clean Architecture
  - Swagger / Swashbuckle
  - GUID-based ID system
  - AI endpoints for category and image suggestions

---

## 📦 Key Modules

### 📦 Product & Inventory

- `ProductCategories` → `ProductGroups` → `SubProductGroups` → `Products`
- `Brands`, `Warehouses`, `WarehouseLimits`
- `GrandTotalStockMovements`, `ByDateStockMovements`
- Stock is reduced from the **user’s regional warehouse first**, then from other public warehouses

### 👤 User Management

- `CurrentAccountCards` (distributors) and `Users` (individual customers)
- Custom registration logic (e.g. masked phone inputs, city/country selector, currency)
- Automatic company code generation: `{cityCode}-{last5DigitsOfTaxNo}`
- Modal-based editable profile interface after login

### 🛒 Cart & Checkout

- CartContext includes: `addToCart`, `updateQuantity`, `clear`, `purchase`
- Backend cart persistence in `CartItems` table
- Quantity controls respect product stock
- Checkout process includes:
  - stock validation
  - warehouse-prioritized deduction
  - insert into `OrderHistories` (one per product, grouped by code)
  - real-time error modal if another user buys first

### 📋 Order History

- Order records grouped by `code` (e.g. `12DDMMYYYYHHABC`)
- User dropdown includes “My Orders” entry
- Orders displayed as **cards**, showing:
  - order code
  - date
  - thumbnails of products
- Detail button opens **modal with all products** (image, name, price, quantity)
- Clicking product image navigates to product detail page

### 🔍 Smart Search

- Navbar includes autocomplete-enabled search input
- Matches: products, categories, groups, sub-groups
- Search modal shows breadcrumb-style results with product links
- `/search` page displays full result grid

### ➕ Product Creation

- Available to permitted distributors (`isSalesPurchasePermitted`)
- AI-powered category/group/subgroup suggestion
- Image upload moves file to `/global/images/products/{productId}/...`
- On re-upload, old image is automatically removed
- Top & bottom price limits are generated based on seller price

---

## 🎨 UI/UX Features

- Two-row navbar: logo, search bar, cart, login/profile
- Sidebar with hover-expand category structure
- Responsive order card layout with modal viewer
- Product detail page shows regional stock levels
- Purchase button disabled when stock is insufficient
- Product thumbnails are interactive (navigate to details)
- Spinners, animated modals, toasts, and smooth transitions

---

## 🔜 Coming Soon

- [x] Order history UI with modal product details ✅
- [ ] Admin dashboard with sales stats & product management
- [ ] i18n support for multilingual experience
- [ ] Payment gateway integration (Iyzico / Stripe)
- [ ] Product reviews & rating system
- [ ] Email notification system for orders and updates

---

## 🚀 Development Setup

### Requirements

- Node.js 18+
- .NET 8 SDK
- SQL Server or LocalDB

### Backend Setup

```bash
cd PaydepoAPI
# Configure connection string in appsettings.json
dotnet ef database update
dotnet run
