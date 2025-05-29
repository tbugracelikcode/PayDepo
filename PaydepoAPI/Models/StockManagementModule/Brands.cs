namespace PaydepoAPI.Models.StockManagementModule
{
    public class Brands
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public string? Description_ { get; set; }
    }
}
