# Paydepo

Paydepo is a full-featured e-commerce platform tailored for the Turkish technology market. It empowers distributors and small vendors to list and manage technology products such as RAM, processors, monitors, cables, and more. The system supports comprehensive inventory tracking, regional stock consumption logic, user-based cart management, and dynamic UI features.

---

## 📈 Project Highlights

- ✅ Multi-layer monorepo with **Next.js** frontend and **.NET 8 Web API** backend
- ✅ Complete stock and warehouse management system with regional priority handling
- ✅ Fully functional cart system with real-time stock validation and out-of-stock UI handling
- ✅ Dynamic category > group > sub-group > product sidebar with modal-based product previews
- ✅ Smart search modal with autocomplete and hierarchical breadcrumb results
- ✅ Product detail pages with per-region stock info and controlled add-to-cart logic
- ✅ Cart persistence in both localStorage and backend DB (CartItems table)
- ✅ Member registration for both companies (CurrentAccountCards) and individuals (Users)
- ✅ Product add/edit UI with AI-based category suggestion and optional image upload
- ✅ Image uploads placed in `/global/images/products/{productId}/...`, with old images replaced if present
- ✅ Purchase flow includes permission check (`IsSalesPurchasePermitted`) and warehouse stock deduction
- ✅ Mobile-responsive, animated, accessible UI with spinner & modals
- ✅ GitHub integrated with structured commit history

---

## 🧱 Technologies Used

### Frontend (Next.js - `paydepo-web`)

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Context API (CartContext)
- Framer Motion (animations)
- Lucide React (icons)
- LocalStorage + backend DB sync
- Global spinner, modal, and route transition UX

### Backend (ASP.NET Core - `PaydepoAPI`)

- .NET 8 Web API
- Entity Framework Core (Code First)
- MS SQL Server
- Swagger / Swashbuckle
- Clean Architecture (N-layered)
- Guid-based IDs
- Warehouse-aware stock movement logic
- AI endpoints for category/image prediction

---

## 📦 Modules Overview

### 📦 Inventory & Stock

- `ProductCategories` → `ProductGroups` → `SubProductGroups` → `Products`
- `Brands`, `Warehouses`, `WarehouseLimits`
- `GrandTotalStockMovements`, `ByDateStockMovements`
- Stok azaltımı: kullanıcı lokasyonuna göre sıralı depo önceliğiyle (local depo → diğerleri)

### 👤 User Management

- `CurrentAccountCards` (for commercial users) and `Users` (individuals)
- Register forms with phone mask, dynamic city/country lists, currency selector
- Auto code: `{city plate code}-{last 5 of taxNumber}`
- Modal-based user info display & update (editable)
- Member-based stock purchase permission (`IsSalesPurchasePermitted`)

### 🛒 Cart System

- CartContext with `addToCart`, `update`, `clear`, `purchase` methods
- CartItems stored in DB and synced to UI
- Out-of-stock modal when others purchase same product
- Controlled quantity change buttons with live stock respect
- Purchase API checks regional warehouse stock and updates it

### 🔍 Smart Search

- Live autocomplete modal on Navbar
- Queries match across products, categories, groups, sub-groups
- Modal shows breadcrumbs and product links
- `/search` page with result grid

### 🖼️ Product Management

- Admins/distributors can add products with existing match or AI-suggested category
- Supports image upload even if product already has an image
- Image moved to `/global/images/products/{productId}/...` and old image replaced

---

## 🧭 UI / UX Features

- Double row Navbar: logo + search + cart + login
- Sidebar with multi-level category drilldown and modal preview
- Region-based stock display on product pages
- Toast messages and modals for purchase and validation feedback
- Global loading spinner during route changes
- Smooth hover shadows and UI feedback

---

## ⏭️ Upcoming Features

- [ ] Order history
- [ ] Admin dashboard
- [ ] Internationalization (i18n)
- [ ] Payment gateway integration (iyzico / Stripe)
- [ ] Product reviews and ratings
- [ ] Email notification system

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
