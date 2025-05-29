namespace PaydepoAPI.Models.FinanceManagementModule
{
    public class Currencies
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public required string CurrencySymbol { get; set; }
        public bool IsLocalCurrency { get; set; }
        public string? Description_ { get; set; }
    }
}
