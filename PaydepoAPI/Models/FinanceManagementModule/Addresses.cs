namespace PaydepoAPI.Models.FinanceManagementModule
{
    public class Addresses
    {
        public Guid Id { get; set; }
        public Guid? UserId { get; set; }
        public Guid? CurrentAccountCardId { get; set; }
        public required string Address_ { get; set; }
        public required string Street { get; set; }
        public required string District { get; set; }
        public required string BuildingNo { get; set; }
        public string? Name { get; set; }
    }
}
