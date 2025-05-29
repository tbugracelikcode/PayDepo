namespace PaydepoAPI.Dto
{
    public class AddOrUpdateProductDto
    {
        public string ProductCode { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public Guid? ExistingProductId { get; set; }
        public bool IsNewProduct { get; set; }
        public Guid BrandId { get; set; }
        public string ProductModel { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public Guid ProductCategoryId { get; set; }
        public Guid ProductGroupId { get; set; }
        public Guid SubProductGroupId { get; set; }
        public string ImagePath { get; set; } = string.Empty;
        public decimal SellerPrice { get; set; }
        public decimal Quantity { get; set; }
        public Guid AddedById { get; set; }
        public Guid LocalWarehouseId { get; set; }
    }
}
