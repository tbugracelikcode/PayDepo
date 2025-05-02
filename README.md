# Paydepo

Paydepo is a professional e-commerce platform designed for the Turkish technology market. It allows distributors and small sellers to list and manage products such as RAM, monitors, cables, and more, while providing robust inventory and financial management.

---

## 📉 Project Status

* ✅ API and Next.js frontend are integrated into a single monorepo.
* ✅ Stock management and cart system are fully functional.
* ✅ Git version control with GitHub is live.
* ⏳ Localization, user authentication, and checkout system will be implemented.

---

## 🎓 Technologies Used

### Frontend (Next.js - `paydepo-web`)

* React 18 (App Router)
* TypeScript
* Tailwind CSS
* Context API for cart state
* LocalStorage for persistence
* Framer Motion (for animations)

### Backend (ASP.NET Core - `PaydepoAPI`)

* ASP.NET Core Web API
* Entity Framework Core
* SQL Server
* Swagger for API documentation
* Guid-based IDs for all entities

---

## 🌎 Core Modules

### Stock Management

* `ProductCategories` > `ProductGroups` > `SubProductGroups` > `Products`
* `Brands`
* `Warehouses`, `WarehouseLimits`
* `GrandTotalStockMovements`, `ByDateStockMovements`

### Financial Management

* `Currencies`
* `CurrentAccountCards`

### Cart System

* Product detail page with stock awareness
* Quantity management ("+", "-") with stock validation
* Persistent cart via localStorage
* Cart badge in Navbar with real-time updates

---

## 🔄 Upcoming Features

* [ ] Internationalization (i18n)
* [ ] User registration and login
* [ ] Order checkout and history
* [ ] Admin panel for product and stock management
* [ ] Advanced search with filters and autocomplete
* [ ] Payment gateway integration

---

## 🔧 Local Setup

### Prerequisites

* Node.js >= 18
* .NET 8 SDK
* SQL Server (or LocalDB)

### Run Backend

```bash
cd PaydepoAPI
# Update appsettings.json with your DB string
dotnet ef database update
dotnet run
```

### Run Frontend

```bash
cd paydepo-web
cp .env.example .env.local # Create your environment config
npm install
npm run dev
```

---

## 📃 License

This project is licensed under the MIT License. See `LICENSE` for more information.
