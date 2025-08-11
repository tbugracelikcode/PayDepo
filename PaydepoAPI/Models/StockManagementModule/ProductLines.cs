namespace PaydepoAPI.Models.StockManagementModule
{
    public class ProductLines
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid ProductCategoryId { get; set; }
        public Guid CurrentAccountCardId { get; set; }
        public Guid WarehouseId { get; set; }
        public decimal Quantity { get; set; }
        public decimal SellerPrice { get; set; }
        public decimal SellingPrice { get; set; }
        public DateTime AddProductDate { get; set; }
        public bool IsDeleted { get; set; }
    }
}
