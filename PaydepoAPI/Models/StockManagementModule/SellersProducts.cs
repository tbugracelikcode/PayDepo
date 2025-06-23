namespace PaydepoAPI.Models.StockManagementModule
{
    public class SellersProducts
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public Guid CurrentAccountCardId { get; set; }
        public decimal SellingQuantity { get; set; }
    }
}
