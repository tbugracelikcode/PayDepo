namespace PaydepoAPI.Models.StockManagementModule
{
    public class ProductCategories
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public string? Description_ { get; set; }
        public decimal ProfitPercentage { get; set; }
    }
}
