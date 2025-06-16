namespace PaydepoAPI.Models.FinanceManagementModule
{
    public class OrderHistories
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public Guid ProductId { get; set; }
        public Guid? UserId { get; set; }
        public Guid? CurrentAccountCardId { get; set; }
        public Guid AddressId { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal Quantity { get; set; }
    }
}
