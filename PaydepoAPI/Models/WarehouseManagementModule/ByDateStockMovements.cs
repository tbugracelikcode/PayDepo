namespace PaydepoAPI.Models.WarehouseManagementModule
{
    public class ByDateStockMovements
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid WarehouseId { get; set; }
        public Guid ProductGroupId { get; set; }
        public Guid ProductCategoryId { get; set; }
        public Guid WarehouseLimitId { get; set; }
        public decimal Quantity { get; set; }
        public decimal ProductEntryQuantity { get; set; }
        public decimal ProductDispatchQuantity { get; set; }
        public DateTime Date_ { get; set; }
        public int Month_ { get; set; }
        public int Year_ { get; set; }
    }
}
