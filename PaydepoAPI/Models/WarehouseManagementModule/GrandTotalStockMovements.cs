namespace PaydepoAPI.Models.WarehouseManagementModule
{
    public class GrandTotalStockMovements
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid WarehouseId { get; set; }
        public Guid ProductGroupId { get; set; }
        public Guid ProductCategoryId { get; set; }
        public Guid WarehouseLimitId { get; set; }
        public decimal Quantity { get; set; }

        public Warehouses Warehouse { get; set; } = null!;
    }
}
