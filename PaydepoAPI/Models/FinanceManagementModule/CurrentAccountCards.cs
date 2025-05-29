namespace PaydepoAPI.Models.FinanceManagementModule
{
    public class CurrentAccountCards
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public string? Description_ { get; set; }
        public string? ShortName { get; set; }
        public string? District { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public string? PostCode { get; set; }
        public string? Tel1 { get; set; }
        public string? GSM { get; set; }
        public string? Responsible { get; set; }
        public string? EMail { get; set; }
        public string? Web_ { get; set; }
        public string? IDNumber { get; set; }
        public string? TaxAdministration { get; set; }
        public string? TaxNumber { get; set; }
        public string? UserPassword { get; set; }
        public string? UserName { get; set; }
        public Guid CurrencyId { get; set; }
        public Guid? LocalWarehouseId { get; set; }
        public bool IsSalesPurchasePermitted { get; set; }
        public int Category_ { get; set; }
    }
}
