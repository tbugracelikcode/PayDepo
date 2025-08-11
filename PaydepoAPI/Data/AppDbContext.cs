using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Models.Global;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Models.WarehouseManagementModule;

namespace PaydepoAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Products> Products { get; set; }
        public DbSet<ProductLines> ProductLines { get; set; }
        public DbSet<Brands> Brands { get; set; }
        public DbSet<ByDateStockMovements> ByDateStockMovements { get; set; }
        public DbSet<Currencies> Currencies { get; set; }
        public DbSet<CurrentAccountCards> CurrentAccountCards { get; set; }
        public DbSet<GrandTotalStockMovements> GrandTotalStockMovements { get; set; }
        public DbSet<ProductCategories> ProductCategories { get; set; }
        public DbSet<ProductGroups> ProductGroups { get; set; }
        public DbSet<SubProductGroups> SubProductGroups { get; set; }
        public DbSet<WarehouseLimits> WarehouseLimits { get; set; }
        public DbSet<Warehouses> Warehouses { get; set; }
        public DbSet<CartItems> CartItems { get; set; }
        public DbSet<Users> Users { get; set; }
        public DbSet<Addresses> Addresses { get; set; }
        public DbSet<OrderHistories> OrderHistories { get; set; }
        public DbSet<SellersProducts> SellersProducts { get; set; }
        public DbSet<Notifications> Notifications { get; set; }
    }
}
