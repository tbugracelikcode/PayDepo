using PaydepoAPI.Models.StockManagementModule;

namespace PaydepoAPI.Dto
{
    public class AnalyzeProductResponseDto
    {
        public string Name { get; set; }
        public string ProductModel { get; set; }
        public string Description_ { get; set; }
        public decimal BottomLimitPrice { get; set; }
        public decimal TopLimitPrice { get; set; }

        public Guid? BrandId { get; set; }
        public Brands? BrandToInsert { get; set; }

        public Guid? ProductCategoryId { get; set; }
        public ProductCategories? CategoryToInsert { get; set; }

        public Guid? ProductGroupId { get; set; }
        public ProductGroups? GroupToInsert { get; set; }

        public Guid? SubProductGroupId { get; set; }
        public SubProductGroups? SubGroupToInsert { get; set; }

        public string GroupOfSubGroup { get; set; } = string.Empty;
        public string CategoryOfGroup { get; set; } = string.Empty;
    }
}
