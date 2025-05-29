namespace PaydepoAPI.Models.WarehouseManagementModule
{
    public class WarehouseLimits
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid WarehouseId { get; set; }
        public decimal MaxQuantity { get; set; }
    }
}
