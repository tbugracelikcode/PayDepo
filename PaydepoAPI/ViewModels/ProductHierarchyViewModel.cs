namespace PaydepoAPI.ViewModels
{
    public class ProductViewModel
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public decimal Stock { get; set; }
        public string? ImagePath_ { get; set; }
    }

    public class SubProductGroupViewModel
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public List<ProductViewModel> Products { get; set; } = new();
    }

    public class ProductGroupViewModel
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public List<SubProductGroupViewModel> SubProductGroups { get; set; } = new();
    }

    public class ProductCategoryViewModel
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public decimal ProfitPercentage { get; set; }
        public List<ProductGroupViewModel> ProductGroups { get; set; } = new();
    }
}
