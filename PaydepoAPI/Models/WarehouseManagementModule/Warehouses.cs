namespace PaydepoAPI.Models.WarehouseManagementModule
{
    public class Warehouses
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public bool IsPrivate { get; set; }
        public string? Description_ { get; set; }
    }
}
