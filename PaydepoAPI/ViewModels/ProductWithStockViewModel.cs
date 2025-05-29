namespace PaydepoAPI.ViewModels
{
    public class ProductWithStockViewModel
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public string? Code { get; set; }
        public string? ProductModel { get; set; }
        public string? Description_ { get; set; }
        public string? ImagePath_ { get; set; }
        public decimal SellerPrice { get; set; }
        public decimal Stock { get; set; }
        public decimal RegionalStock { get; set; }
        public decimal MainStock { get; set; }
        public string? ProductCategoryName { get; set; }
        public string? ProductGroupName { get; set; }
        public string? SubProductGroupName { get; set; }

    }
}
