using PaydepoAPI.Models.StockManagementModule;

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
        public decimal BottomLimitPrice { get; set; }
        public decimal TopLimitPrice { get; set; }
        public string ImagePath { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public Guid AddedById { get; set; }           //  loglama için opsiyonel yaptım
        public Guid LocalWarehouseId { get; set; }
        public decimal SellerPrice { get; set; }
        public Guid CurrentAccountCardId { get; set; }

        public Brands? BrandToInsert { get; set; }
        public ProductCategories? CategoryToInsert { get; set; }
        public ProductGroups? GroupToInsert { get; set; }
        public SubProductGroups? SubGroupToInsert { get; set; }

    }
}
