namespace PaydepoAPI.Models.StockManagementModule
{
    public class ProductGroups
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public Guid ProductCategoryId { get; set; }
        public string? Description_ { get; set; }
    }
}
