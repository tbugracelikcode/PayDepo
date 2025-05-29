namespace PaydepoAPI.Models.StockManagementModule
{
    public class Products
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public string? ImagePath_ { get; set; }
        public decimal BottomLimitPrice { get; set; }
        public decimal SellerPrice { get; set; }
        public decimal TopLimitPrice { get; set; }
        public Guid ProductCategoryId { get; set; }
        public Guid ProductGroupId { get; set; }
        public Guid SubProductGroupId { get; set; }
        public Guid BrandId { get; set; }
        public string? ProductModel { get; set; }
        public string? Description_ { get; set; }
    }
}
