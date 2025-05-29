using PaydepoAPI.Models.StockManagementModule;

namespace PaydepoAPI.Models.Global
{
    public class CartItems
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        public Guid ProductId { get; set; }
        public int Quantity { get; set; }
        public Products Product { get; set; }
    }
}
